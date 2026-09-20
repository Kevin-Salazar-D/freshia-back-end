import RedisClient from "./redis.client.js";
import Logger from "../../config/logs.js";

class RedisPublisher {
  private redisClient: RedisClient;

  constructor(redisClient: RedisClient) {
    this.redisClient = redisClient;
  }

  public async publishEvent(nameStream: string, nameEvent: string, data: object): Promise<void> {
    const client = this.redisClient.getClient();

    try {
      const messageId = await client.xadd(
        nameStream,
        "*",
        "event",
        nameEvent,
        "data",
        JSON.stringify(data)
      );

      Logger.info(
        { nameStream, nameEvent, messageId },
        `[Redis Streams] Evento ${nameEvent} publicado con éxito`
      );

     
    } catch (error) {
      Logger.error({ nameStream, nameEvent, err: error },
        `[Redis Streams] Error crítico al publicar evento ${nameEvent}`
      );
      throw error; 
    }

    
  }
}

export default RedisPublisher;