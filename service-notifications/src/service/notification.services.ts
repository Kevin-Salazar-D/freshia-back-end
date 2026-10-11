// src/service/notification.services.ts
import { Expo, type ExpoPushMessage } from "expo-server-sdk";
import type { UserExpoToken, ExpiringProduct, TimeOfDay } from "../../events/radis.typeRedis.js";
import { getRandomKitchenMessage } from "../data/messageData.js";
import { buildExpiryMessage } from "../utils/notification.time.js";
import Logger from "../../config/logs.js";

class NotificationService {
  private expo: Expo;

  constructor(expo: Expo) {
    this.expo = expo;
  }

  // ALERTAS DIARIAS: mensaje aleatorio de cocina para todos los usuarios activos
  public async sendNotificationDaily(users: UserExpoToken[]): Promise<void> {
    const messages: ExpoPushMessage[] = [];

    for (const item of users) {
      if (!item.expoPushToken || !Expo.isExpoPushToken(item.expoPushToken)) {
        Logger.warn({ userId: item.id }, "[NotificationService] Token inválido o nulo omitido");
        continue;
      }

      const { title, body } = getRandomKitchenMessage(item.firstName);

      messages.push({
        to: item.expoPushToken,
        sound: "default",
        title,
        body,
        data: { screen: "inventory", userId: item.id },
      });
    }

    if (messages.length === 0) {
      Logger.warn("[NotificationService] No hay destinatarios válidos para despachar.");
      return;
    }

    // Expo acepta máximo 100 mensajes por solicitud
    const chunks = this.expo.chunkPushNotifications(messages);

    for (const chunk of chunks) {
      try {
        const tickets = await this.expo.sendPushNotificationsAsync(chunk);

        let rejected = 0;
        for (const ticket of tickets) {
          if (ticket.status === "error") {
            rejected++;
            Logger.warn(
              { error: ticket.details?.error, detail: ticket.message },
              "[NotificationService] Expo rechazó una notificación"
            );
          }
        }

        Logger.info(
          { accepted: tickets.length - rejected, rejected },
          "[NotificationService] Lote diario enviado a Expo"
        );
      } catch (error) {
        // Un lote fallido no cancela los demás
        Logger.error({ err: error }, "[NotificationService] Error al enviar lote de notificaciones");
      }
    }
  }

  // AVISO DE CADUCIDAD: una notificación por usuario con sus productos.
  // Lanza error si Expo falla (para que el Handler no confirme el mensaje).
  public async sendExpiryNotification(
    expoPushToken: string,
    products: ExpiringProduct[],
    timeOfDay: TimeOfDay
  ): Promise<void> {
    if (!Expo.isExpoPushToken(expoPushToken)) {
      // Error permanente: reintentar no lo arregla, así que no se lanza
      Logger.warn("[NotificationService] Token inválido en aviso de caducidad, se omite");
      return;
    }
    if (products.length === 0) return;

    const { title, body } = buildExpiryMessage(products, timeOfDay);

    const [ticket] = await this.expo.sendPushNotificationsAsync([
      {
        to: expoPushToken,
        sound: "default",
        title,
        body,
        data: { screen: "inventory", type: "expiry", timeOfDay },
      },
    ]);

    if (ticket?.status === "error") {
      // El dispositivo ya no existe: reintentar es inútil
      if (ticket.details?.error === "DeviceNotRegistered") {
        Logger.warn("[NotificationService] DeviceNotRegistered en aviso de caducidad, se omite");
        return;
      }
      throw new Error(`Expo rechazó la notificación: ${ticket.message}`);
    }
  }
}

export default NotificationService;