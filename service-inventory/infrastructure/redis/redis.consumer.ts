import RedisClient from "./redis.client.js";
import type { RadisEvent } from "../../events/radis.typeRedis.js";
import Logger from "../../config/logs.js";

class RedisConsumer {
  private redisClient: RedisClient;

  constructor(redisClient: RedisClient) {
    this.redisClient = redisClient;
  }

  // Creamos los grupos donde estarán las publicaciones
  public async createConsumerGroup(streamName: string, groupName: string): Promise<void> {
    const client = this.redisClient.getClient();

    try {
      await client.xgroup(
        "CREATE",
        streamName,
        groupName,
        "0",
        "MKSTREAM"
      );

      Logger.info(
        { stream: streamName, group: groupName },
        "[Redis Streams] Consumer Group creado con éxito"
      );
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes("BUSYGROUP")) {
        Logger.warn(
          { stream: streamName, group: groupName },
          "[Redis Streams] Consumer Group ya existe"
        );
        return;
      }

      Logger.error(
        { stream: streamName, group: groupName, err: error },
        "[Redis Streams] Error al crear el Consumer Group"
      );
      throw error;
    }
  }

  public async readEvent<T = Record<string, any>>( nameGroupEvent: string, nameConsumer: string, streamName: string): Promise<RadisEvent<T>[]> {
  const client = this.redisClient.getClient();
  let events: any = null;

  try {

      events = await client.xreadgroup(
        "GROUP",       //VAMOS A BUSCAR EN UN UN GGRUP
        nameGroupEvent,
        nameConsumer,
        "COUNT", 10,     // Procesa en lotes controlados para evitar saturar memoria
        "BLOCK", 2000,   //ESPERAR 2 SEGGUDNOS ANTES DE HACER UNA ACCION
        "STREAMS",       //LO ESTAMOS LEYENDO DESDE STREAMS
        streamName,      //EL NOMBRE DE STREAMMS
        ">"              
    );
  } catch (error) {
    Logger.error(
      { stream: streamName, group: nameGroupEvent, err: error },
      "[Redis Streams] Error al ejecutar xreadgroup"
    );
    return [];
  }

  if (!events || events.length === 0) return [];

  const result: RadisEvent<T>[] = events.flatMap((items: any) => {
    const currentStream = items[0];
    const messages = items[1];

    if (!messages || messages.length === 0) return [];

    return messages
      .map((data: any) => {
        const messageId = data[0];
        const field = data[1];

        if (!messageId || !field) {
          Logger.error(
            { stream: currentStream, rawData: data },
            "[Redis Streams] Mensaje descartado: formato inválido o vacío"
          );
          return null;
        }

        const nameEvent = field[1];
        const rawData = field[3];

        if (!nameEvent || !rawData) {
          Logger.error(
            { stream: currentStream, messageId, field },
            "[Redis Streams] Mensaje descartado: campos incompletos"
          );
          return null;
        }

        try {
          return {
            streamName: currentStream,
            messageId, 
            nameEvent,
            data: JSON.parse(rawData) as T,
          };
        } catch (error) {
          Logger.error(
            { stream: currentStream, messageId, rawData, err: error },
            "[Redis Streams] Mensaje descartado: payload JSON corrupto"
          );
          return null;
        }
      })
      .filter((event: any): event is RadisEvent<T> => event !== null);
  });

  return result;
}

  // Confirmamos que el evento se completó
  public async ackEvent(nameEvent: string, nameGroupEvent: string, messageId: string): Promise<number> {
    const client = this.redisClient.getClient();

    try {
      const result = await client.xack(
        nameEvent,
        nameGroupEvent,
        messageId
      );

      Logger.info(
        { stream: nameEvent, group: nameGroupEvent, messageId, acknowledged: result === 1 },
        "[Redis Streams] Evento confirmado (XACK)"
      );

      return result;
    } catch (error) {
      Logger.error(
        { stream: nameEvent, group: nameGroupEvent, messageId, err: error },
        "[Redis Streams] Error al confirmar evento con XACK"
      );
      throw error;
    }
  }
}

export default RedisConsumer;