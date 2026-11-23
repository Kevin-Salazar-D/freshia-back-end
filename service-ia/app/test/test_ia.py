# service-ia/app/test/test_ia.py
import json
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq

BASE_DIR = Path(__file__).resolve().parents[2]  # apunta a service-ia/
load_dotenv(BASE_DIR / ".env")

api_key = os.getenv("GROQ_API_KEY")
if not api_key:
    raise RuntimeError("Falta la variable GROQ_API_KEY en el archivo .env")

model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
client = Groq(api_key=api_key)

SYSTEM_PROMPT = (
    "Eres un chef de cocina casera mexicana. "
    "Recibirás una lista de ingredientes disponibles. Elige únicamente de 2 a 4 "
    "que combinen bien entre sí para crear 1 receta rica y coherente; ignora los que no combinen "
    "(nunca mezcles ingredientes dulces y salados de forma absurda). "
    "Responde EXCLUSIVAMENTE con un objeto JSON válido con esta estructura exacta: "
    '{"titulo": "string", "tiempo_minutos": int, "ingredientes_usados": ["string"], "pasos": ["string"]}. '
    "Máximo 5 pasos breves en español."
)

pruebas = [
    ["huevo", "jitomate", "cebolla", "chile"],
    ["sandia", "cebolla", "leche", "platano", "huevo", "queso", "yogurt"],
]

print(f"Probando Groq con el modelo: {model_name}\n")

for idx, ingredientes in enumerate(pruebas, start=1):
    print("=" * 55)
    print(f"PRUEBA {idx} | Ingredientes: {ingredientes}")
    t0 = time.perf_counter()

    respuesta = client.chat.completions.create(
        model=model_name,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Ingredientes disponibles: {', '.join(ingredientes)}"},
        ],
        response_format={"type": "json_object"},
        reasoning_effort="low",
        temperature=0.4,
        max_completion_tokens=1024,
    )

    dt = time.perf_counter() - t0
    texto = respuesta.choices[0].message.content
    tokens = respuesta.usage.completion_tokens

    data = json.loads(texto)
    print(json.dumps(data, indent=2, ensure_ascii=False))
    print(f"\nTiempo: {dt:.2f} s | Tokens: {tokens} ({tokens / dt:.1f} tok/s)\n")