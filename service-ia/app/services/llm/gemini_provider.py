# app/services/llm/gemini_provider.py
import time
from typing import Type, TypeVar

from google import genai
from google.genai import types
from google.genai.errors import APIError
from pydantic import BaseModel

from app.services.llm.base import LLMProvider, LLMProviderError, LLMUnavailableError

T = TypeVar("T", bound=BaseModel)


class GeminiProvider(LLMProvider):
    def __init__(
        self,
        api_key: str,
        model: str = "gemini-3.8-flash",
        max_retries: int = 3,
    ):
        self.client = genai.Client(api_key=api_key)
        self.model = model
        self.max_retries = max_retries

    def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: Type[T],
        temperature: float = 0.4,
    ) -> T:
        response = None
        for attempt in range(1, self.max_retries + 1):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        response_mime_type="application/json",
                        response_schema=response_model,
                        temperature=temperature,
                    ),
                )
                break
            except APIError as error:
                if error.code in (503, 429):
                    if attempt < self.max_retries:
                        wait_time = attempt * 2
                        print(f"[Gemini {error.code}]: Reintentando intento {attempt + 1} en {wait_time}s...")
                        time.sleep(wait_time)
                        continue
                    raise LLMUnavailableError(
                        f"Gemini saturado ({error.code})."
                    ) from error
                raise LLMProviderError(
                    f"Error en la API de Gemini ({error.code}): {error}"
                ) from error

        if not response or not response.text:
            raise LLMProviderError("Gemini devolvió una respuesta vacía.")

        return response_model.model_validate_json(response.text)