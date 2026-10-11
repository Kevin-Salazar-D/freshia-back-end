# app/services/youtube_service.py
from typing import Optional
import httpx


class YouTubeService:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: str = "https://www.googleapis.com/youtube/v3/search",
        timeout: float = 4.0,
    ):
        self.api_key = api_key
        self.base_url = base_url
        self.timeout = timeout

    def search_video_id(self, query: str) -> Optional[str]:
        """
        Consulta YouTube Data API v3 para obtener el videoId más relevante.
        Si la API falla, no hay clave o se supera la cuota, devuelve None
        sin detener el flujo de la aplicación.
        """
        if not self.api_key:
            return None

        params = {
            "part": "snippet",
            "q": query,
            "type": "video",
            "maxResults": 1,
            "key": self.api_key,
        }

        try:
            with httpx.Client(timeout=self.timeout) as http_client:
                response = http_client.get(self.base_url, params=params)
                if response.status_code == 200:
                    items = response.json().get("items", [])
                    if items:
                        return items[0]["id"]["videoId"]
                else:
                    print(f"[YouTubeService Warning]: Status {response.status_code}: {response.text}")
        except Exception as error:
            print(f"[YouTubeService Error]: Falló la búsqueda para '{query}': {error}")
            return None

        return None