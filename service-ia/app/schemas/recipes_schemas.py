# app/schemas/recipes_schemas.py
from datetime import date
from typing import List, Optional
from pydantic import BaseModel, Field


class DataProduct(BaseModel):
    nameProduct: str = Field(..., description="Nombre del alimento")
    expirationDate: date = Field(..., description="Fecha de caducidad (YYYY-MM-DD)")
    quantity: float = Field(..., description="Cantidad disponible")
    unit: str = Field(..., description="Unidad de medida (piezas, gramos, etc.)")


class GenerateRecipesRequest(BaseModel):
    products: List[DataProduct]


class RecipeIngredient(BaseModel):
    name: str = Field(..., description="Nombre del ingrediente")
    amount: str = Field(..., description="Porción requerida")
    isFromPantry: bool = Field(
        ...,
        description="True si proviene del inventario del usuario; False si es condimento asumido"
    )


class Recipe(BaseModel):
    title: str = Field(..., description="Nombre atractivo y conciso de la receta")
    description: str = Field(..., description="Breve descripción del platillo")
    prepTimeMinutes: int = Field(..., description="Tiempo aproximado de preparación")
    difficulty: str = Field(..., description="Nivel: Fácil, Medio o Difícil")
    youtubeSearchQuery: str = Field(
        ...,
        description="Término corto de búsqueda para YouTube en español, ej: 'receta salteado jitomate y espinaca'"
    )
    youtubeVideoId: Optional[str] = Field(
        default=None,
        description="ID del video en YouTube (11 caracteres). Se resuelve en el backend"
    )
    rescuedIngredients: List[str] = Field(
        ...,
        description="Ingredientes del inventario en riesgo de caducar aprovechados"
    )
    ingredients: List[RecipeIngredient] = Field(..., description="Lista de ingredientes necesarios")
    instructions: List[str] = Field(..., description="Pasos numerados y concisos")


class RecipeResponse(BaseModel):
    recipes: List[Recipe]