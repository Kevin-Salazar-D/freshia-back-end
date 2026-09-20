import { Redis } from "ioredis";

class RedisClient {
  private  redisHost: string;
  private  redisPort: number;
  private client: Redis;

  constructor(port: number, host: string) {
    this.redisHost = host;
    this.redisPort = port;

    this.client = new Redis({
      host: this.redisHost,
      port: this.redisPort,
     
    });

    this.redisEvents();
  }
  // Cliente escuchando los eventos de conexión
  private redisEvents():void{
    //cliente escuchando
   this.client.on("connect", () => {
      console.log(` [Redis] Conectando a ${this.redisHost}:${this.redisPort}...`);
    });

    this.client.on("ready", () => {
      console.log(" [Redis] Conexión establecida y lista para operar");
    });

    this.client.on("error", (error) => {
      console.error(" [Redis] Error en la conexión:", error.message);
    });

    this.client.on("close", () => {
      console.warn("[Redis] Conexión cerrada");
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
    } catch (error) {
      console.error("[Redis] Error al desconectar:", error);
      this.client.disconnect();
    }
  }

}

export default RedisClient;