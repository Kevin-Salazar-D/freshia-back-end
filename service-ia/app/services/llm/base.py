# app/services/llm/base.py
from abc import ABC, abstractmethod
from typing import Type, TypeVar
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


class LLMProviderError(Exception):
    """Error genérico de comunicación o respuesta con cualquier proveedor LLM."""
    pass


class LLMUnavailableError(LLMProviderError):
    """El proveedor LLM está saturado o alcanzó su límite temporal (429 / 503)."""
    pass


class LLMProvider(ABC):
    @abstractmethod
    def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: Type[T],
        temperature: float = 0.4,
    ) -> T:
        """Genera una respuesta y la valida contra un esquema Pydantic."""
        pass