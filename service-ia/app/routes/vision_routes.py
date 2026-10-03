# app/routes/vision_routes.py
from fastapi import APIRouter, UploadFile, File, Depends, Request
from app.controllers.vision_controller import vision_controller
from app.services.vision_service import VisionIAService
from app.schemas.vision_schemas import ResponseStatusFood

router = APIRouter(prefix="/freshia/ia/vision", tags=["Vision IA"])


# Función proveedora directa para la inyección de dependencias
def get_vision_service(request: Request) -> VisionIAService:
    return VisionIAService(model=request.app.state.yolo_model)


@router.post(
    "/detect",
    response_model=ResponseStatusFood,
    summary="Detectar alimentos en una imagen",
)
async def detect_food(
    file: UploadFile = File(...),
    vision_service: VisionIAService = Depends(get_vision_service),
):
    return await vision_controller.process_image(file=file, service=vision_service)