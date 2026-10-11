import { Redis } from "ioredis";
import Logger from "../../config/logs.js"; // Ajusta la ruta relativa a tu carpeta config

class RedisClient {
  private redisHost: string;
  private redisPort: number;
  private client: Redis;

  constructor(port: number, host: string) {
    this.redisHost = host;
    this.redisPort = port;

    this.client = new Redis({
      host: this.redisHost,
      port: this.redisPort,
      maxRetriesPerRequest: null,
    
      //recononectar a redis por si hubo una falla
      retryStrategy: (times) => {
        const delay = Math.min(times * 100, 3000);
        return delay;
      },
    });

    this.redisEvents();
  }

  // Cliente escuchando los eventos de conexión
  private redisEvents(): void {
    this.client.on("connect", () => {
      Logger.info(`[Redis] Conectando a ${this.redisHost}:${this.redisPort}...`);
    });

    this.client.on("ready", () => {
      Logger.info("[Redis] Conexión establecida y lista para operar");
    });

    this.client.on("error", (error: Error) => {
      Logger.error({ err: error.message }, "[Redis] Error en la conexión");
    });

    this.client.on("close", () => {
      Logger.warn("[Redis] Conexión cerrada");
    });

    this.client.on("reconnecting", () => {
      Logger.warn("[Redis] Reintentando conexión...");
    });
  }

  // Getters
  public getClient(): Redis {
    return this.client;
  }

  public getHost(): string {
    return this.redisHost;
  }

  public getPort(): number {
    return this.redisPort;
  }

  // Cierre controlado de conexiones
  public async disconnect(): Promise<void> {
    try {
      await this.client.quit();
      Logger.info("[Redis] Desconexión limpia completada");
    } catch (error) {
      Logger.error({ err: error }, "[Redis] Error al desconectar limpiamente, forzando cierre");
      this.client.disconnect();
    }
  }
}

export default RedisClient;