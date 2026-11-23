# app/services/llm/factory.py
import os

from app.services.llm.base import LLMProvider
from app.services.llm.gemini_provider import GeminiProvider
from app.services.llm.groq_provider import GroqProvider


def create_llm_provider() -> LLMProvider:
   
    provider = os.getenv("LLM_PROVIDER", "groq").strip().lower()

    #si se usa GORQ COMO IA 
    if provider == "groq":
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise RuntimeError("Falta GROQ_API_KEY en el archivo .env")
        return GroqProvider(
            api_key=api_key,
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-20b"),
            reasoning_effort=os.getenv("GROQ_REASONING_EFFORT", "low"),
        )

    #si se usa GEMINI COMO IA 

    if provider == "gemini":
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("Falta GEMINI_API_KEY en el archivo .env")
        return GeminiProvider(
            api_key=api_key,
            model=os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
        )

    raise ValueError(f"LLM_PROVIDER no soportado: '{provider}'. Usa 'groq' o 'gemini'.")