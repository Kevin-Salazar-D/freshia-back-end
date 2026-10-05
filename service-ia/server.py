# server.py
import os
import uvicorn
from dotenv import load_dotenv

load_dotenv()

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))

    print(f"Arrancando Freshia AI en http://{host}:{port}")
    print(f"Swagger UI disponible en: http://{host}:{port}/docs")

    uvicorn.run(
        "app.app:app",
        host=host,
        port=port,
        reload=True
    )