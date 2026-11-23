# app/app.py
import asyncio
import json
import os
from contextlib import asynccontextmanager
from pathlib import Path

import torch
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLOWorld

# Rutas de los routers
from app.routes.recipe_routes import router as recipe_router
from app.routes.vision_routes import router as vision_router
from app.services.llm.factory import create_llm_provider
from app.services.vision_service import CLIPVerifier

# Cargar variables de entorno del archivo .env
load_dotenv()


def _resolve_env_path(base_dir: Path, env_var: str) -> Path:
    raw_path = os.getenv(env_var)
    if not raw_path:
        raise RuntimeError(f"Falta la variable {env_var} en el archivo .env")

    path = Path(raw_path)
    if not path.is_absolute():
        path = (base_dir / path).resolve()

    if not path.exists():
        raise FileNotFoundError(f"No se encontró el archivo de {env_var} en: {path}")
    return path


# Manejador del ciclo de vida de la aplicación
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Limita hilos de CPU para el VPS KVM 2
    torch.set_num_threads(int(os.getenv("TORCH_NUM_THREADS", "2")))

    base_dir = Path(__file__).resolve().parent.parent
    model_path = _resolve_env_path(base_dir, "MODEL_PATH")
    rules_path = _resolve_env_path(base_dir, "RULES_MODEL_IA")

    with rules_path.open("r", encoding="utf-8") as f:
        rules = json.load(f)

    print(f"[YOLO-World] Cargando modelo en memoria desde: {model_path}")
    app.state.yolo_model = YOLOWorld(str(model_path))
    app.state.clip_verifier = CLIPVerifier(
        catalog=rules["catalog"],
        distractors=rules["distractors"],
    )
    app.state.yolo_imgsz = int(os.getenv("YOLO_IMGSZ", "640"))

    # Proveedor LLM desacoplado (Groq / Gemini según .env)
    app.state.llm_provider = create_llm_provider()
    print(
        f"[LLM] Proveedor inicializado: {type(app.state.llm_provider).__name__} "
        f"({app.state.llm_provider.model})"
    )

    # Control de concurrencia y cola
    app.state.ia_lock = asyncio.Lock()
    app.state.ia_en_cola = 0
    app.state.max_ia_queue = int(os.getenv("MAX_IA_QUEUE", "5"))

    yield

    print("[IA] Liberando modelos de memoria...")
    app.state.yolo_model = None
    app.state.clip_verifier = None
    app.state.llm_provider = None


# Instancia principal de FastAPI
app = FastAPI(
    title="Freshia AI Service",
    version="2.0.0",
    description="Microservicio de Visión por Computadora (YOLO-World + CLIP) y Generación de Recetas (LLM)",
    lifespan=lifespan,
)

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de rutas de los dos módulos
app.include_router(vision_router)
app.include_router(recipe_router)


@app.get("/health")
async def health_check():
    lock = getattr(app.state, "ia_lock", None)
    llm = getattr(app.state, "llm_provider", None)
    return {
        "status": "ok",
        "service": "freshia-ai",
        "llm_provider": type(llm).__name__ if llm else None,
        "llm_model": getattr(llm, "model", None),
        "ia_ocupada": lock.locked() if lock else False,
        "en_cola": getattr(app.state, "ia_en_cola", 0),
    }