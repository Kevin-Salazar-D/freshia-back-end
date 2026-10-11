# app/services/vision_service.py
from __future__ import annotations
from typing import TYPE_CHECKING
import cv2
import numpy as np

if TYPE_CHECKING:
    from ultralytics import YOLO


class VisionIAService:
    def __init__(self, model: YOLO):
        self.model = model

    def imageProcess(self, contents: bytes) -> dict:
        # Convertir bytes a buffer uint8
        image_byte = np.frombuffer(contents, np.uint8)

        # Decodificar imagen con OpenCV
        image = cv2.imdecode(image_byte, cv2.IMREAD_COLOR)

        if image is None:
            raise ValueError("La imagen no pudo ser leída correctamente.")

        # Inferencia con YOLO
        result_IA = self.model.predict(
            source=image,
            conf=0.58,
            iou=0.45,
            imgsz=640,
            verbose=False,
        )

        food_detected = []
        inventory_count = {}

        print("\n" + "=" * 55)
        print("🔍 [YOLO VISION] PROCESANDO DETECCIÓN DE IMAGEN")
        print("=" * 55)

        for result in result_IA:
            boxes = result.boxes
            if len(boxes) == 0:
                print("⚠️  No se detectaron alimentos con confianza >= 58%.")

            for idx, box in enumerate(boxes, start=1):
                cls_id = int(box.cls[0].item())
                name = result.names[cls_id]
                conf = float(box.conf[0].item())
                confidence_percent = round(conf * 100, 2)

                # Coordenadas de la bounding box [x1, y1, x2, y2]
                coords = [round(c, 1) for c in box.xyxy[0].tolist()]

                # Imprimir cada item en tiempo real
                print(f"  {idx}. [{name.upper()}] -> Confianza: {confidence_percent}% | BBox: {coords}")

                food_detected.append({
                    "name": name,
                    "confidence": confidence_percent,
                })
                inventory_count[name] = inventory_count.get(name, 0) + 1

     
        return {
            "status": "success",
            "total_items": len(food_detected),
            "inventory": inventory_count,
            "details_items": food_detected,
        }