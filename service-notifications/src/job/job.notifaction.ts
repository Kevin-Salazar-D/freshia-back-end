// src/jobs/notification.job.ts
import cron from "node-cron";
import type RedisNotificationStore from "../../infrastructure/redis/redis.notifcationStore.js";
import type NotificationService from "../service/notification.services.js";
import { generateRandomDelay, sleep } from "../utils/notification.time.js";
import Logger from "../../config/logs.js";

const TIMEZONE = "America/Mexico_City";

export class NotificationJob {
  private store: RedisNotificationStore;
  private notification: NotificationService;
  private task: ReturnType<typeof cron.schedule> | null = null;

  constructor(store: RedisNotificationStore, notification: NotificationService) {
    this.store = store;
    this.notification = notification;
  }

  public startNotificationCron(): void {
    this.task = cron.schedule(
      "0 10 * * *",
      async () => {
        try {
          const randomDelay = generateRandomDelay(0, 240);
          const minutesToWait = Math.round(randomDelay / 60000);

          Logger.info(
            { minutes: minutesToWait },
            "[NotificationJob] Programado a las 10:00 (hora de México). Esperando antes de enviar..."
          );

          await sleep(randomDelay);

          // Leemos los usuarios activos de nuestro propio store (ya no dependemos de service-auth)
          const users = await this.store.getAllEnabledUsers();

          if (users.length === 0) {
            Logger.warn("[NotificationJob] No hay usuarios con notificaciones activas.");
            return;
          }

          await this.notification.sendNotificationDaily(users);

          Logger.info(
            { total: users.length },
            "[NotificationJob] Notificaciones diarias enviadas"
          );
        } catch (error) {
          Logger.error({ err: error }, "[NotificationJob] Error al procesar el job");
        }
      },
      { timezone: TIMEZONE }
    );

    Logger.info("[NotificationJob] Cron diario activo (10:00, hora de México).");
  }

  public stopNotificationCron(): void {
    this.task?.stop();
  }
}