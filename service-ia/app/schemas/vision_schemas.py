# app/schemas/vision_schema.py
from pydantic import BaseModel
from typing import List, Optional

# Define el detalle de cada alimento detectado por YOLO
class ProductDetail(BaseModel):
    name: str                           # ej: "apple", "onion", "banana"
    confidence: float                   # Nivel de certeza (0.0 a 1.0)
    box: Optional[List[float]] = []     # Coordenadas [x1, y1, x2, y2] (opcional)

# Respuesta que se enviará al API Gateway / Front
class ResponseStatusFood(BaseModel):
    status: str                         # "success" o "error"
    total_items: int                    # Cantidad total de alimentos detectados
    details_items: List[ProductDetail] = []  # Lista con los objetos detectados