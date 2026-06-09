#librerias
from ultralytics import YOLO
import numpy as np
import cv2
from functools import lru_cache


#creamos una clase para el servicio de vision_artificial

class VisionIaService:
    def __init__(self):
        #ejecutanos una vez cuandno se llame al servicio
     
        try:
            #traemos el modelo 
            self.model = YOLO("models/best.pt")
        except Exception as error:
            self.model = None
            print(f"Error al cargarndo Freshia vision IA YOLO: {error}")

    #funcion para obtener la imafgen en bytes
    async def imageProcess(self, contents:bytes) -> dict:

        #convertimos la imagen en bytes para que se pueda trasformar en una imagen que se puedea leer 
        nprr = np.frombuffer(contents, np.uint8)
        
        #convertumos los datos a una imagen
        image = cv2.imdecode(nprr, cv2.IMREAD_COLOR)

        #validamos la imagen
        if image is None:
           raise ValueError("La imagen no se pudo leer correctamente por favor, intentelo de nuevo")
        
        #usamos la IA 
        result = self.model.predict(source=image, conf=0.70, verbose=False )

        foodDetected = []
        inventaryCount = {}

        #los resultados obtenidos los pasamos como resultado
        for r in result:
            for box in r.boxes:
                name = r.names[int(box.cls[0].item())]
                conf = float(box.conf[0].item())

                foodDetected.append({"name": name, "confidence": round(conf * 100, 2)})
                inventaryCount[name] = inventaryCount.get(name, 0) + 1
    
        # alfinal regresamos los objetos detctados por la IA
        return {
            "total_items": len(foodDetected),
            "inventario": inventaryCount,
            "details_items": foodDetected
        }
            
@lru_cache()
def get_vision_service() -> VisionIaService:
    return VisionIaService()