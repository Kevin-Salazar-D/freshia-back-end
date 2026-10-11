# app/dependencies.py
import os
from functools import lru_cache
from fastapi import Depends, Request
from google import genai

from app.services.youtube_service import YouTubeService
from app.services.recipes_ia_service import RecipeService
from app.services.vision_service import VisionIAService


@lru_cache
def get_gemini_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("La variable GEMINI_API_KEY no está configurada en el entorno.")
    return genai.Client(api_key=api_key)


@lru_cache
def get_youtube_service() -> YouTubeService:
    api_key = os.getenv("YOUTUBE_API_KEY")
    return YouTubeService(api_key=api_key)


def get_recipe_service(
    client: genai.Client = Depends(get_gemini_client),
    youtube_service: YouTubeService = Depends(get_youtube_service),
) -> RecipeService:
    return RecipeService(client=client, youtube_service=youtube_service)


# --- Proveedor para YOLO ---
def get_vision_service(request: Request) -> VisionIAService:
    return VisionIAService(model=request.app.state.yolo_model)