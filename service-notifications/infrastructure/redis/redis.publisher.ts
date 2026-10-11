import Logger from "../../config/logs.js";
import type RedisClient from "./redis.client.js";

class RedisPublisher {
  private redisClient: RedisClient;

  constructor(redisClient: RedisClient) {
    this.redisClient = redisClient;
  }

  public async publishEvent(nameStream: string, nameEvent: string, data: object): Promise<string> {
    const client = this.redisClient.getClient();

    try {
      const messageID = await client.xadd(
        nameStream,
        "*",
        "event",
        nameEvent,
        "data",
        JSON.stringify(data)
      );

      Logger.info(
        { nameStream, nameEvent, messageID },
        `[Redis Streams] Evento ${nameEvent} publicado con éxito`
      );

      return messageID as string;
    } catch (error) {
      Logger.error(
        { nameStream, nameEvent, err: error },
        `[Redis Streams] Error crítico al publicar evento ${nameEvent}`
      );
      throw error;
    }
  }
}

export default RedisPublisher;