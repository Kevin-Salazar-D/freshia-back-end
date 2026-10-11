// CREAMOS EL CONSUMIDOR PARA LEER EVENTOS DE REDIS STREAMS
import type RedisClient from "./redis.client.js";
import type { RedisEvent } from "../../events/radis.typeRedis.js";
import { fieldsToObject } from "../../src/utils/notification.field.js";
import Logger from "../../config/logs.js";

class RedisConsumer {
  private redisClient: RedisClient;

  constructor(redisClient: RedisClient) {
    this.redisClient = redisClient;
  }

  // Creamos el grupo de consumidores si no existe
  public async createConsumerGroup(streamName: string, groupName: string): Promise<void> {
    const client = this.redisClient.getClient();

    try {
      // "0" para leer historial si fuera necesario, MKSTREAM crea el stream si aún no existe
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
    } catch (error) {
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

  // Leemos los eventos de Redis Streams
  public async readEvent<T extends RedisEvent = RedisEvent>(
    nameGroupEvent: string,
    nameConsumer: string,
    streamName: string,
    count: number = 10,
    blockMs: number = 2000 // 2000ms evita saturar la CPU
  ): Promise<T[]> {
    const client = this.redisClient.getClient();

    // Sin try/catch: si Redis falla, el error sube al Worker, que espera y reintenta
    const response = await client.xreadgroup(
      "GROUP", nameGroupEvent, nameConsumer,
      "COUNT", count,
      "BLOCK", blockMs,
      "STREAMS", streamName, ">"
    );

    // Si no hay eventos retornamos un arreglo vacío
    if (!response) return [];

    const result: T[] = [];

    for (const [currentStream, messages] of response) {
      for (const [messageId, fields] of messages) {
       
        if (!fields) {
          Logger.error(
            { stream: currentStream, messageId },
            "[Redis Streams] Mensaje descartado: ya no existe en el stream"
          );
          await this.discardMessage(currentStream, nameGroupEvent, messageId);
          continue;
        }

       const { event: nameEvent, data: rawData } = fieldsToObject(fields);

        if (!nameEvent || !rawData) {
          Logger.error(
            { stream: currentStream, messageId, fields },
            "[Redis Streams] Mensaje descartado: campos incompletos"
          );
          await this.discardMessage(currentStream, nameGroupEvent, messageId);
          continue;
        }

        try {
          result.push({
            streamName: currentStream,
            messageId,
            nameEvent,
            data: JSON.parse(rawData),
          } as T);
        } catch (error) {
          Logger.error(
            { stream: currentStream, messageId, rawData, err: error },
            "[Redis Streams] Mensaje descartado: payload JSON corrupto"
          );
          await this.discardMessage(currentStream, nameGroupEvent, messageId);
        }
      }
    }

    return result;
  }

  // Confirmar mensaje procesado (XACK)
  public async ackEvent(streamName: string, nameGroupEvent: string, messageId: string): Promise<number> {
    const client = this.redisClient.getClient();

    try {
      const result = await client.xack(streamName, nameGroupEvent, messageId);

      Logger.info(
        { stream: streamName, group: nameGroupEvent, messageId, acknowledged: result === 1 },
        "[Redis Streams] Evento confirmado (XACK)"
      );

      return result;
    } catch (error) {
      Logger.error(
        { stream: streamName, group: nameGroupEvent, messageId, err: error },
        "[Redis Streams] Error al confirmar evento con XACK"
      );
      throw error;
    }
  }

  // Confirma un mensaje irrecuperable (corrupto) sin romper la lectura del resto
  private async discardMessage(streamName: string, groupName: string, messageId: string): Promise<void> {
    try {
      await this.ackEvent(streamName, groupName, messageId);
    } catch {
      // ackEvent ya registró el error; seguimos con los demás mensajes
    }
  }
}

export default RedisConsumer;