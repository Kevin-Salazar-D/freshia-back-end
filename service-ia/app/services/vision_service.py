# app/services/vision_service.py
#Esta es la parte del serviio de la ia de YOLO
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

        # YOLO redimensiona internamente respetando aspecto con imgsz=640
        result_IA = self.model.predict(
            source=image,
            conf=0.58,        # Filtra esas dudas que rondan el 50%
            iou=0.45,
            imgsz=640,
            verbose=False
        )

        food_detected = []
        inventory_count = {}
         #el resultado lo da en forma de box y matrices as que lo recorremos con un for

        for result in result_IA:
            for box in result.boxes:
                cls_id = int(box.cls[0].item())
                name = result.names[cls_id]
                conf = float(box.conf[0].item())

                food_detected.append({
                    "name": name,
                    "confidence": round(conf * 100, 2)
                })
                inventory_count[name] = inventory_count.get(name, 0) + 1

        return {
            "status": "success",
            "total_items": len(food_detected),
            "inventory": inventory_count,
            "details_items": food_detected
        }