// src/utils/coreFetch.ts
import type { CoreFetchConfig } from "../interfaces/types";

class CoreFetch {
  private baseUrl: string;
  private config: CoreFetchConfig;

  constructor(baseUrl: string = "", config: CoreFetchConfig = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.config = config;
  }

  private async apiRequest<T>(
    endpoint: string,
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    body?: any
  ): Promise<T> {

    //Armamos las cabeceras base desde la configuración
    const headers: Record<string, string> = {
      ...(this.config.headers || {}),
    };

    //Inyectamos el token si viene en config
    const token = this.config.token;
    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ")
        ? token
        : `Bearer ${token}`;
    }

    const init: RequestInit = {
      method,
      headers,
    };

    if (body) {
      if (body instanceof FormData) {
        init.body = body;
      } else {
        headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(body);
      }
    }

    // Resolver URL completa
    const url = endpoint.startsWith("http")
      ? endpoint
      : `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

    const response = await fetch(url, init);

    if (!response.ok) {
      const errorText = await response.text();
      let parsedError: any;
      try {
        parsedError = JSON.parse(errorText);
      } catch {
        parsedError = { message: errorText };
      }
      throw new Error(
        parsedError.message || `Error HTTP ${response.status} en ${method} ${url}`
      );
    }

    if (response.status === 204) {
      return null as T;
    }

    return (await response.json()) as T;
  }

  // Métodos directos: solo URL y opcionalmente body
  get<T>(endpoint: string): Promise<T> {
    return this.apiRequest<T>(endpoint, "GET");
  }

  post<T>(endpoint: string, body?: any): Promise<T> {
    return this.apiRequest<T>(endpoint, "POST", body);
  }

  put<T>(endpoint: string, body?: any): Promise<T> {
    return this.apiRequest<T>(endpoint, "PUT", body);
  }

  patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.apiRequest<T>(endpoint, "PATCH", body);
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.apiRequest<T>(endpoint, "DELETE");
  }
}

export default CoreFetch;