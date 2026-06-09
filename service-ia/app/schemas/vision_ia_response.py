#en este archivo se definar las reglas de lo que resivira nuestar IA

from pydantic import BaseModel
from typing import List

#esta clase define el detalle de un alimeto/veerdura deetectada
class FoodDetail(BaseModel):
    name:str  #puede ser una calabazam, chile
    confidence: float #que tan seguro esta la IA del nombre del alimento

#mandaremos al front una vez la IA analize la imagfen
class RespondeStatusFood(BaseModel):
    status: str
    total_items: int #cantidad de objetos detectados
    details_items: List[FoodDetail] # aqui le pasamos una lista conn los objetos detectados por la IA
