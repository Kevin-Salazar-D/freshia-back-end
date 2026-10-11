// src/app.ts - Microservicio de notificaciones de Freshia
import "dotenv/config";
import { Expo } from "expo-server-sdk";
import Logger from "../config/logs.js";

//infrestructura de redis
import RedisClient from "../infrastructure/redis/redis.client.js";
import RedisConsumer from "../infrastructure/redis/redis.consumer.js";
import RedisNotificationStore from "../infrastructure/redis/redis.notifcationStore.js";

//evento y acciones de redis
import RedisNotificationHandler from "../events/radis.event.handlerNotification.js";
import RedisNotificationWorker from "../events/redis.event.worker.js";

//servicios y logica de motifcaciones
import NotificationService from "./service/notification.services.js";
import { NotificationJob } from "./job/job.notifaction.js";

class App {
  private redisHost: string;
  private redisPort: number;
  private redisClient!: RedisClient;
  private redisWorker!: RedisNotificationWorker;
  private notificationJob!: NotificationJob; // CAMBIO 2
  private workerPromise: Promise<void> | null = null;
  private isShuttingDown: boolean = false;
  private expo: Expo;

  constructor(redisHost: string, redisPort: number) {
    this.redisHost = redisHost;
    this.redisPort = redisPort;
    this.expo = new Expo();
    this.initializeModules();
  }

  private initializeModules(): void {
    this.redisClient = new RedisClient(this.redisPort, this.redisHost);

    const redisConsumer = new RedisConsumer(this.redisClient);
    const redisStore = new RedisNotificationStore(this.redisClient);

    const notificationService = new NotificationService(this.expo);
    const handlerNotification = new RedisNotificationHandler(notificationService, redisStore);

    this.redisWorker = new RedisNotificationWorker(redisConsumer, handlerNotification);
    this.notificationJob = new NotificationJob(redisStore, notificationService);
  }

  public async start(): Promise<void> {
    Logger.info(
      { host: this.redisHost, port: this.redisPort },
      "[App] Arrancando service-notifications..."
    );

    // Guardamos la promesa para poder esperarla al apagar
    this.workerPromise = this.redisWorker.workerStartNotification();

    // Si falla al arrancar, no tiene sentido seguir vivo: salimos para que nos reinicien
    this.workerPromise.catch((err) => {
      Logger.fatal({ err }, "[Worker] Error irrecuperable en RedisNotificationWorker");
      process.exit(1);
    });

    // CAMBIO 4: arrancamos el cron de notificaciones diarias
    this.notificationJob.startNotificationCron();

    const shutdown = async () => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;

      Logger.info("[App] Señal recibida. Deteniendo servicio...");
      try {
        // CAMBIO 5: primero el cron, para que no arranque una ejecución nueva
        this.notificationJob.stopNotificationCron();
        this.redisWorker.stopWorkerNotification();
        // Esperamos a que termine el mensaje en curso antes de cerrar Redis
        await this.workerPromise?.catch(() => {});
        await this.stop();
        Logger.info("[App] Desconexión completada.");
        process.exit(0);
      } catch (err) {
        Logger.error({ err }, "[App] Error durante el apagado");
        process.exit(1);
      }
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);

    Logger.info("[App] Worker y cron lanzados en segundo plano.");
  }

  // Método para desconexión limpia al apagar el servicio
  public async stop(): Promise<void> {
    if (this.redisClient) {
      await this.redisClient.disconnect();
    }
  }
}

export default App;