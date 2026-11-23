# app/routes/vision_routes.py
import asyncio

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status

from app.dependecies import get_ia_lock, get_vision_service
from app.schemas.vision_schemas import ResponseStatusFood
from app.services.vision_service import VisionIAService

router = APIRouter(prefix="/freshia/ia/vision", tags=["Vision IA"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post(
    "/detect",
    response_model=ResponseStatusFood,
    status_code=status.HTTP_200_OK,
    summary="Detectar alimentos en una imagen con YOLO-World + CLIP",
)
async def detect_food(
    request: Request,
    file: UploadFile = File(..., description="Imagen del alimento (JPG, PNG, WebP)"),
    vision_service: VisionIAService = Depends(get_vision_service),
    ia_lock: asyncio.Lock = Depends(get_ia_lock),
):
    # 1. Validación de tipo MIME
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo enviado no es una imagen válida.",
        )

    # 2. Lectura y validación de contenido y tamaño en memoria
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo de imagen está vacío.",
        )
    if len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="La imagen supera el límite máximo permitido de 10 MB.",
        )

    # 3. Control de cola para evitar saturación en CPU
    if request.app.state.ia_en_cola >= request.app.state.max_ia_queue:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El servicio de visión está ocupado. Intenta de nuevo en unos segundos.",
        )

    # 4. Procesamiento en hilo separado respetando el turno del lock
    request.app.state.ia_en_cola += 1
    try:
        async with ia_lock:
            return await asyncio.to_thread(vision_service.imageProcess, contents)
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(val_err),
        )
    except Exception as err:
        print(f"[VisionRoute Error]: {err}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al procesar la imagen con el modelo de visión.",
        )
    finally:
        request.app.state.ia_en_cola -= 1