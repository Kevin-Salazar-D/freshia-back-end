# Importamos las librerías necesarias de FastAPI
from fastapi import APIRouter, Depends, UploadFile, File

# Importamos TUS schemas y TU servicio
from app.schemas.vision_ia_response import RespondeStatusFood
from app.service.vision_service.vision_ia_service import VisionIaService, get_vision_service

router = APIRouter()

@router.post("/vision/analyze", response_model=RespondeStatusFood)
async def capturar_image(
    file: UploadFile = File(...), 
    # inyectamos el servicio
    servicio_ia: VisionIaService = Depends(get_vision_service)
):
    # --- PRINTS DE DEBUGGING (ENTRADA) ---
    print("\n" + "="*50)
    print("📥 [BACKEND] Petición POST recibida en /vision/analyze")
    
    try:
        # Leemos la imagen (la caja misteriosa de bytes)
        contents = await file.read()
        print(f"📦 [BACKEND] Imagen leída correctamente. Tamaño: {len(contents)} bytes")
        
        print("⚙️ [BACKEND] Mandando imagen al servicio de IA (YOLO)...")
        resultado = await servicio_ia.imageProcess(contents)
        
        print("✅ [BACKEND] Todo chido, devolviendo respuesta al celular.")
        print("="*50 + "\n")
        
        return RespondeStatusFood(
            status="success",
            total_items=resultado["total_items"],
            details_items=resultado["details_items"]
        )
        
    except ValueError as val_err:
        print(f"⚠️ [BACKEND ERROR DE VALIDACIÓN]: {val_err}")
        print("="*50 + "\n")
        return RespondeStatusFood(status="error", total_items=0, details_items=[])
        
    except Exception as e:
        print(f"❌ [BACKEND ERROR INTERNO]: {e}")
        print("="*50 + "\n")
        return RespondeStatusFood(status="error", total_items=0, details_items=[])