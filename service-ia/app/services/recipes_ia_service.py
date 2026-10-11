# app/services/recipe_service.py
import time
from datetime import date
from typing import List
from google import genai
from google.genai import types
from google.genai.errors import APIError

from app.schemas.recipes_schemas import DataProduct, RecipeResponse
from app.services.youtube_service import YouTubeService


class RecipeService:
    def __init__(self, client: genai.Client, youtube_service: YouTubeService):
        self.client = client
        self.youtube_service = youtube_service

    def generate_recipes_from_inventory(self, products: List[DataProduct], max_retries: int = 3) -> RecipeResponse:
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

        prompt = f"""
        Eres un chef profesional enfocado en cocina sustentable y aprovechamiento total de alimentos (cero desperdicio).
        Genera entre 2 y 3 recetas atractivas, nutritivas y prácticas utilizando los ingredientes disponibles.

        REGLAS ESTRICTAS:
        1. PRIORIDAD ABSOLUTA: Debes usar obligatoriamente los ingredientes de la lista 'PRODUCTOS URGENTES POR VENCER' para evitar desperdicio.
        2. Puedes complementar con alimentos de 'OTROS PRODUCTOS DISPONIBLES'.
        3. Puedes asumir condimentos básicos de despensa (sal, pimienta, aceite, agua, ajo, hierbas).
        4. Las recetas deben ser claras y con pasos concisos.
        5. Para cada receta, genera un 'youtubeSearchQuery' corto y directo en español para localizar un tutorial en video adecuado.

        PRODUCTOS URGENTES POR VENCER:
        {', '.join(urgent_items) if urgent_items else 'Ninguno en estado crítico'}

        OTROS PRODUCTOS DISPONIBLES:
        {', '.join(regular_items) if regular_items else 'Ninguno adicional'}
        """

        # Bucle de reintentos para mitigar saturación temporal (503)
        response = None
        for attempt in range(1, max_retries + 1):
            try:
                response = self.client.models.generate_content(
                    model="gemini-3.8-flash",
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=RecipeResponse,
                        temperature=0.4,
                    ),
                )
                break  # Si tuvo éxito, sale del bucle
            except APIError as error:
                # Si es error 503 (servidor ocupado) o 429 (límite por segundo), esperamos y reintentamos
                if error.code in (503, 429) and attempt < max_retries:
                    wait_time = attempt * 2  # 2s en el primer intento, 4s en el segundo
                    print(f"[Gemini 503]: Servidores ocupados. Reintentando intento {attempt + 1} en {wait_time}s...")
                    time.sleep(wait_time)
                else:
                    raise error

        recipe_data = RecipeResponse.model_validate_json(response.text)

        for recipe in recipe_data.recipes:
            recipe.youtubeVideoId = self.youtube_service.search_video_id(recipe.youtubeSearchQuery)

        return recipe_data