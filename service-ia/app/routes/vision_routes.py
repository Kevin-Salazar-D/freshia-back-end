# app/routes/vision_routes.py
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from app.services.vision_service import VisionIAService
from app.schemas.vision_schemas import ResponseStatusFood
from app.dependecies import get_vision_service

router = APIRouter(prefix="/freshia/ia/vision", tags=["Vision IA"])


@router.post(
    "/detect",
    response_model=ResponseStatusFood,
    status_code=status.HTTP_200_OK,
    summary="Detectar alimentos en una imagen con YOLO",
)
async def detect_food(
    file: UploadFile = File(..., description="Imagen del alimento (JPG, PNG, WebP)"),
    vision_service: VisionIAService = Depends(get_vision_service),
):
    # 1. Validación de tipo MIME
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo enviado no es una imagen válida.",
        )

    # 2. Lectura y validación de contenido en memoria
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo de imagen está vacío.",
        )

    # 3. Procesamiento directo con el servicio inyectado
    try:
        return vision_service.imageProcess(contents)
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