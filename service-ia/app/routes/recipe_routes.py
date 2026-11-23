# app/routes/recipe_routes.py
from fastapi import APIRouter, Depends, HTTPException, status

from app.dependecies import get_recipe_service
from app.schemas.recipes_schemas import GenerateRecipesRequest, RecipeResponse
from app.services.llm.base import LLMProviderError, LLMUnavailableError
from app.services.recipes_ia_service import RecipeService

router = APIRouter(prefix="/freshia/ia/recipes", tags=["Recetas IA"])


@router.post(
    "/suggest",
    response_model=RecipeResponse,
    status_code=status.HTTP_200_OK,
)
def suggest_recipes(
    payload: GenerateRecipesRequest,
    recipe_service: RecipeService = Depends(get_recipe_service),
):
    if not payload.products:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La lista de productos del inventario no puede estar vacía.",
        )

    try:
        return recipe_service.generate_recipes_from_inventory(payload.products)
    except LLMUnavailableError as err:
        print(f"[LLM Unavailable]: {err}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="El servicio de IA está experimentando alta demanda. Intenta de nuevo en unos momentos.",
        )
    except LLMProviderError as err:
        print(f"[LLM Provider Error]: {err}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error de comunicación con el motor de IA.",
        )
    except Exception as error:
        print(f"[RecipeRoutes Error]: {error}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno en el servidor.",
        )