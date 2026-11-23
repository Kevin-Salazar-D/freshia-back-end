# app/dependecies.py
import asyncio
import os
from functools import lru_cache

from fastapi import Depends, HTTPException, Request

from app.services.llm.base import LLMProvider
from app.services.recipes_ia_service import RecipeService
from app.services.vision_service import VisionIAService
from app.services.youtube_service import YouTubeService


# --- Proveedores para Recetas (LLM + YouTube) ---
def get_llm_provider(request: Request) -> LLMProvider:
    llm_provider = getattr(request.app.state, "llm_provider", None)
    if llm_provider is None:
        raise HTTPException(
            status_code=503,
            detail="El proveedor de IA para recetas no está disponible.",
        )
    return llm_provider


@lru_cache
def get_youtube_service() -> YouTubeService:
    api_key = os.getenv("YOUTUBE_API_KEY")
    return YouTubeService(api_key=api_key)


def get_recipe_service(
    llm_provider: LLMProvider = Depends(get_llm_provider),
    youtube_service: YouTubeService = Depends(get_youtube_service),
) -> RecipeService:
    return RecipeService(
        llm_provider=llm_provider,
        youtube_service=youtube_service,
    )


# --- Proveedores para Visión (YOLO-World + CLIP) ---
def get_vision_service(request: Request) -> VisionIAService:
    yolo_model = getattr(request.app.state, "yolo_model", None)
    clip_verifier = getattr(request.app.state, "clip_verifier", None)

    if yolo_model is None or clip_verifier is None:
        raise HTTPException(
            status_code=503,
            detail="Los modelos de visión no están disponibles.",
        )

    return VisionIAService(
        model=yolo_model,
        clip_verifier=clip_verifier,
        imgsz=getattr(request.app.state, "yolo_imgsz", 640),
    )


def get_ia_lock(request: Request) -> asyncio.Lock:
    lock = getattr(request.app.state, "ia_lock", None)
    if lock is None:
        raise HTTPException(
            status_code=503,
            detail="El control de concurrencia de visión no está inicializado.",
        )
    return lock