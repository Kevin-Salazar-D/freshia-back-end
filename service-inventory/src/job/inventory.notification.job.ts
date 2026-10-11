// src/job/inventory.notification.job.ts
import cron from "node-cron";
import type RedisPublisher from "../../infrastructure/redis/redis.publisher.js";
import type ProductUserService from "../services/productUser.services.js";
import Logger from "../../config/logs.js";
import { chunkArray } from "../utils/inventory.chunkArray.js";
import { getTodayUtcMs, toUtcDayMs, DAY_MS } from "../utils/inventory.date.js";
import type { TimeOfDay, UserExpiringBatchItem } from "../interfaces/inventory.interfaces.js";

const TIMEZONE = "America/Mexico_City";

export class InventoryExpiryJob {
  private redisPublisher: RedisPublisher;
  private productUserService: ProductUserService;
  private morningTask: ReturnType<typeof cron.schedule> | null = null;
  private afternoonTask: ReturnType<typeof cron.schedule> | null = null;

  constructor(redisPublisher: RedisPublisher, productUserService: ProductUserService) {
    this.redisPublisher = redisPublisher;
    this.productUserService = productUserService;
  }

  public startInventoryExpiryCron(): void {
    // 08:00 - Planeación preventiva (hoy y los próximos 3 días)
    this.morningTask = cron.schedule(
      "0 8 * * *",
      async () => {
        Logger.info("[InventoryExpiryJob] Ejecutando alerta matutina de caducidades (08:00)...");
        await this.processExpiringItems(3, "morning");
      },
      { timezone: TIMEZONE }
    );

    // 16:00 - Consumo urgente (hoy y mañana)
    this.afternoonTask = cron.schedule(
      "0 16 * * *",
      async () => {
        Logger.info("[InventoryExpiryJob] Ejecutando alerta vespertina de caducidades (16:00)...");
        await this.processExpiringItems(1, "afternoon");
      },
      { timezone: TIMEZONE }
    );

    Logger.info("[InventoryExpiryJob] Crons de caducidad activos (08:00 y 16:00, hora de México).");
  }

  public stopInventoryExpiryCron(): void {
    this.morningTask?.stop();
    this.afternoonTask?.stop();
    Logger.info("[InventoryExpiryJob] Crons de caducidad detenidos correctamente.");
  }

  private async processExpiringItems(daysAhead: number, timeOfDay: TimeOfDay): Promise<void> {
    try {
      const expiringUsers = await this.productUserService.getExpirationProducts(daysAhead);

      if (!expiringUsers || expiringUsers.length === 0) {
        Logger.info({ timeOfDay }, "[InventoryExpiryJob] No hay productos por caducar.");
        return;
      }

      // Comparamos días de calendario: hoy (México) contra la fecha guardada (UTC)
      const todayMs = getTodayUtcMs();

      const formattedBatch: UserExpiringBatchItem[] = expiringUsers.map((userGroup) => ({
        userId: userGroup.userId,
        products: userGroup.data.map((prod) => ({
          name: prod.name,
          quantity: prod.quantity,
          daysLeft: Math.round((toUtcDayMs(new Date(prod.expirationDate)) - todayMs) / DAY_MS),
        })),
      }));

      // Bloques de 100 usuarios por mensaje
      const userBatches = chunkArray(formattedBatch, 100);
      let published = 0;

      for (const batch of userBatches) {
        try {
          await this.redisPublisher.publishEvent(
            "freshia.events",
            "INVENTORY_PRODUCTS_EXPIRING_BATCH",
            { batch, timeOfDay }
          );
          published++;
        } catch (error) {
          // Un lote fallido no cancela los demás
          Logger.error({ err: error, timeOfDay }, "[InventoryExpiryJob] No se pudo publicar un lote");
        }
      }

      Logger.info(
        { timeOfDay, published, total: userBatches.length, users: formattedBatch.length },
        "[InventoryExpiryJob] Lotes de caducidad publicados"
      );
    } catch (error) {
      Logger.error({ err: error, timeOfDay }, "[InventoryExpiryJob] Error al procesar caducidades");
    }
  }
}

export default InventoryExpiryJob;