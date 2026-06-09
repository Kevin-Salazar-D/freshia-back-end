# agregamos las librerias para python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # IMPORTANTE PARA EL FRONTEND
import uvicorn
import os
from dotenv import load_dotenv

from app.api.route_vision_ia import router
# cargamos variables de entorno
load_dotenv()

app = FastAPI(title="Freshia AI - Servicio de Visión")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def ruta_prueba():
    return {"mensaje": "Hola Bienvenido al servicio de IA de freshia"}

app.include_router(router)

if __name__ == "__main__":
    
    # obtenemos el puerto desde el .env
    port = int(os.getenv("PORT", 8000))
    
    print("="*50)
    print(f"Servidor arrancando en http://localhost:{port}")
    print(f"Documentacion disponible en http://localhost:{port}/docs")
    print("="*50)
    
    # arrancamos el servidor
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=True)