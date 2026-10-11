// Worker en segundo plano escuchando y ejecutando eventos de Redis Streams
import type RedisConsumer from "../infrastructure/redis/redis.consumer.js";
import type RedisNotificationHandler from "./radis.event.handlerNotification.js";
import type { NotificationRedisEvent } from "./radis.typeRedis.js"; // CAMBIO 1
import Logger from "../config/logs.js";

class RedisNotificationWorker {
  private redisConsumer: RedisConsumer;
  private redisHandler: RedisNotificationHandler;
  private isRunning: boolean = false;

  constructor(redisConsumer: RedisConsumer, redisHandler: RedisNotificationHandler) {
    this.redisConsumer = redisConsumer;
    this.redisHandler = redisHandler;
  }

  public async workerStartNotification(): Promise<void> {
    const STREAM_NAME = "freshia.events";
    const GROUP_NAME = "notification-service";
    const CONSUMER_NAME = "notification-consumer-send";

    this.isRunning = true;

    // Crear el consumer group si no existe
    await this.redisConsumer.createConsumerGroup(STREAM_NAME, GROUP_NAME);
    Logger.info(
      { stream: STREAM_NAME, group: GROUP_NAME, consumer: CONSUMER_NAME },
      "[Worker] Worker de notificaciones iniciado y escuchando eventos"
    );

    while (this.isRunning) {
      try {
        // CAMBIO 2: el genérico ahora es el evento completo
        const events = await this.redisConsumer.readEvent<NotificationRedisEvent>(
          GROUP_NAME,
          CONSUMER_NAME,
          STREAM_NAME
        );

        for (const event of events) {
          try {
            await this.redisHandler.dispatchEvent(event);
            await this.redisConsumer.ackEvent(STREAM_NAME, GROUP_NAME, event.messageId);
          } catch (handlerError) {
            Logger.error(
              { messageId: event.messageId, err: handlerError },
              "[Worker] Error al procesar o confirmar; mensaje conservado en estado pending"
            );
          }
        }
      } catch (loopError) {
        Logger.error({ err: loopError }, "[Worker] Error en el ciclo de lectura");
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  public stopWorkerNotification(): void {
    this.isRunning = false;
    Logger.info("[Worker] Deteniendo el worker de notificaciones...");
  }
}

export default RedisNotificationWorker;