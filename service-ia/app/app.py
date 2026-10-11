# app/app.py
import os
from contextlib import asynccontextmanager
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

# Rutas de los routers
from app.routes.vision_routes import router as vision_router
from app.routes.recipe_routes import router as recipe_router

# Cargar variables de entorno del archivo .env
load_dotenv()


# Manejador del ciclo de vida de la aplicación
@asynccontextmanager
async def lifespan(app: FastAPI):
    BASE_DIR = Path(__file__).resolve().parent.parent
    default_model = str(BASE_DIR / "models" / "v3.10.1" / "best.pt")
    model_path = os.getenv("MODEL_PATH", default_model)

    print(f"[YOLO] Cargando modelo en memoria desde: {model_path}")
    app.state.yolo_model = YOLO(model_path)

    yield

    print("[YOLO] Liberando modelo de memoria...")
    app.state.yolo_model = None


# Instancia principal de FastAPI
app = FastAPI(
    title="Freshia AI Service",
    version="1.0.0",
    description="Microservicio de Visión por Computadora (YOLO) y Generación de Recetas (Gemini)",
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
def health_check():
    return {"status": "ok", "service": "freshia-ai"}