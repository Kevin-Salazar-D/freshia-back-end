# app/app.py
import os
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from dotenv import load_dotenv

from app.routes.vision_routes import router as vision_router

# Cargar variables de entorno del archivo .env
load_dotenv()


# Manejador del ciclo de vida de la aplicación
@asynccontextmanager
async def lifespan(app: FastAPI):

    BASE_DIR = Path(__file__).resolve().parent.parent

    default_model = str(BASE_DIR / "models" / "v3.10.1" / "best.pt")
    model_path = os.getenv("MODEL_PATH", default_model)
    app.state.yolo_model = YOLO(model_path)

    yield 


# Instancia principal de FastAPI
app = FastAPI(
    title="Freshia AI Vision",
    version="1.0.0",
    description="Microservicio de detección y clasificación de alimentos con YOLO",
    lifespan=lifespan,
)

# Configuración de CORS para permitir peticiones desde clientes web o móviles
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registro de las rutas de visión
app.include_router(vision_router)