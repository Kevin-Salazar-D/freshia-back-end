# app/controllers/vision_controller.py
from fastapi import UploadFile, HTTPException, status
from app.services.vision_service import VisionIAService

class VisionController:

    async def process_image(self, file: UploadFile, service: VisionIAService) -> dict:

        if not file:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se proporcionó ningún archivo",
            )

        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El archivo enviado no es una imagen válida.",
            )

        try:
            contents = await file.read()

            if len(contents) == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El archivo de imagen está vacío.",
                )

            # Llamamos a nuestro servicio
            result = service.imageProcess(contents)
            return result

        except HTTPException:
            # Re-lanza los errores 400 sin convertirlos en 500
            raise
        except ValueError as val_err:
            # Errores de decodificación de imagen desde OpenCV
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(val_err),
            )
        except Exception as err:
            print(f"[VisionController Error]: {err}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Ocurrió un error al procesar la imagen con el modelo de visión.",
            )

# Instancia para exportar
vision_controller = VisionController()