# app/services/recipes_ia_service.py
from datetime import date
from typing import List

from app.schemas.recipes_schemas import DataProduct, RecipeResponse
from app.services.llm.base import LLMProvider
from app.services.youtube_service import YouTubeService


class RecipeService:
    def __init__(self, llm_provider: LLMProvider, youtube_service: YouTubeService):
        self.llm = llm_provider
        self.youtube_service = youtube_service

    def generate_recipes_from_inventory(self, products: List[DataProduct]) -> RecipeResponse:
        today = date.today()

        urgent_items = []
        regular_items = []

        for p in products:
            days_left = (p.expirationDate - today).days
            label = f"{p.nameProduct} ({p.quantity} {p.unit}, vence en {days_left} días)"

            if days_left <= 2:
                urgent_items.append(label)
            else:
                regular_items.append(label)

        system_prompt = """
Eres un chef profesional enfocado en cocina sustentable y aprovechamiento total de alimentos (cero desperdicio).
Genera entre 2 y 3 recetas atractivas, nutritivas y prácticas utilizando los ingredientes disponibles.

REGLAS ESTRICTAS:
1. PRIORIDAD ABSOLUTA: Debes usar obligatoriamente los ingredientes de la lista 'PRODUCTOS URGENTES POR VENCER' para evitar desperdicio.
2. Puedes complementar con alimentos de 'OTROS PRODUCTOS DISPONIBLES', eligiendo solo combinaciones culinariamente coherentes (no mezcles sabores dulces y salados de forma absurda).
3. Puedes asumir condimentos básicos de despensa (sal, pimienta, aceite, agua, ajo, hierbas).
4. Las recetas deben ser claras y con pasos concisos en español.
5. Para cada receta, genera un 'youtubeSearchQuery' corto y directo en español para localizar un tutorial en video adecuado.
""".strip()

        user_prompt = f"""
PRODUCTOS URGENTES POR VENCER:
{', '.join(urgent_items) if urgent_items else 'Ninguno en estado crítico'}

OTROS PRODUCTOS DISPONIBLES:
{', '.join(regular_items) if regular_items else 'Ninguno adicional'}
""".strip()

        recipe_data = self.llm.generate_json(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            response_model=RecipeResponse,
            temperature=0.4,
        )

        for recipe in recipe_data.recipes:
            recipe.youtubeVideoId = self.youtube_service.search_video_id(recipe.youtubeSearchQuery)

        return recipe_data