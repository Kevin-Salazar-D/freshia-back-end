# app/services/llm/groq_provider.py
import json
import time
from typing import Type, TypeVar

from groq import APIConnectionError, APIError, APIStatusError, Groq, RateLimitError
from pydantic import BaseModel

from app.services.llm.base import LLMProvider, LLMProviderError, LLMUnavailableError

T = TypeVar("T", bound=BaseModel)


class GroqProvider(LLMProvider):
    def __init__(
        self,
        api_key: str,
        model: str = "openai/gpt-oss-20b",
        reasoning_effort: str | None = "low",
        max_completion_tokens: int = 3000,
        max_retries: int = 3,
    ):
        self.client = Groq(api_key=api_key)
        self.model = model
        self.reasoning_effort = reasoning_effort
        self.max_completion_tokens = max_completion_tokens
        self.max_retries = max_retries

    def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: Type[T],
        temperature: float = 0.4,
    ) -> T:
        schema_json = json.dumps(response_model.model_json_schema(), ensure_ascii=False)
        full_system_prompt = (
            f"{system_prompt}\n\n"
            "RESPONDE ÚNICAMENTE con un objeto JSON válido que cumpla estrictamente "
            f"este JSON Schema:\n{schema_json}"
        )

        kwargs = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": full_system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
            "temperature": temperature,
            "max_completion_tokens": self.max_completion_tokens,
        }

        if self.reasoning_effort and "gpt-oss" in self.model:
            kwargs["reasoning_effort"] = self.reasoning_effort

        response = None
        for attempt in range(1, self.max_retries + 1):
            try:
                response = self.client.chat.completions.create(**kwargs)
                break
            except (RateLimitError, APIStatusError) as error:
                status = getattr(error, "status_code", None)
                if status in (429, 500, 502, 503):
                    if attempt < self.max_retries:
                        wait_time = attempt * 2
                        print(f"[Groq {status}]: Reintentando intento {attempt + 1} en {wait_time}s...")
                        time.sleep(wait_time)
                        continue
                    raise LLMUnavailableError(
                        f"Groq no disponible temporalmente ({status})."
                    ) from error
                raise LLMProviderError(f"Error en la API de Groq ({status}): {error}") from error
            except (APIConnectionError, APIError) as error:
                raise LLMProviderError(f"Error de conexión con Groq: {error}") from error

        content = response.choices[0].message.content
        if not content:
            raise LLMProviderError("Groq devolvió una respuesta vacía.")

        return response_model.model_validate_json(content)