# app/app.py
import os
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

    model_path = os.getenv("MODEL_PATH", "models/best.pt")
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

