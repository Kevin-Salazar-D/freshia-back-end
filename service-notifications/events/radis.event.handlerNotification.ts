// events/radis.event.handlerNotification.ts
import type NotificationService from "../src/service/notification.services.js";
import type { NotificationRedisEvent, RedisEvent } from "./radis.typeRedis.js";
import type RedisNotificationStore from "../infrastructure/redis/redis.notifcationStore.js";
import Logger from "../config/logs.js";

class RedisNotificationHandler {
    private notification: NotificationService;
    private notificationStore: RedisNotificationStore;

    constructor(notification: NotificationService, notificationStore: RedisNotificationStore) {
        this.notification = notification;
        this.notificationStore = notificationStore;
    }

    public async dispatchEvent(event: NotificationRedisEvent): Promise<void> {
        try {
            switch (event.nameEvent) {
                case "SEND_USERS_DATA_NOTIFICATION": {
                    const users = event.data?.users;
                    if (!Array.isArray(users) || users.length === 0) {
                        Logger.warn(
                            { messageId: event.messageId },
                            "[Redis Streams] Evento omitido: la lista 'users' viene vacía o no existe"
                        );
                        return;
                    }

                    // Enviamos las notificaciones diarias
                    await this.notification.sendNotificationDaily(users);

                    Logger.info(
                        { messageId: event.messageId },
                        "[Redis Streams] Notificaciones diarias procesadas correctamente"
                    );
                    break;
                }

                case "USER_EXPO_TOKEN_UPDATED": {
                    const data = event.data;

                    if (!data.userId || !data.expoPushToken) {
                        Logger.warn(
                            { messageId: event.messageId },
                            "[Redis Streams] Usuario sin identificador o token de notificación"
                        );
                        return;
                    }

                    // Guardamos el token y habilitamos las alertas
                    await this.notificationStore.updateUserToken(
                        data.userId,
                        data.expoPushToken,
                        data.firstName
                    );

                    Logger.info(
                        { messageId: event.messageId, userId: data.userId },
                        "[Redis Streams] Token almacenado y alertas habilitadas correctamente"
                    );
                    break;
                }

                case "USER_ALERTS_DISABLED": {
                    const data = event.data;

                    if (!data.userId) {
                        Logger.warn(
                            { messageId: event.messageId },
                            "[Redis Streams] No se puede desactivar las alertas: falta el identificador del usuario"
                        );
                        return;
                    }

                    // Desactivamos las alertas del usuario en Redis
                    await this.notificationStore.desactivateUserToken(data.userId);

                    Logger.info(
                        { messageId: event.messageId, userId: data.userId },
                        "[Redis Streams] Alertas desactivadas correctamente"
                    );
                    break;
                }

                case "INVENTORY_PRODUCTS_EXPIRING_BATCH": {
                    const { batch, timeOfDay } = event.data;

                    if (!Array.isArray(batch) || batch.length === 0 || !timeOfDay) {
                        Logger.warn(
                            { messageId: event.messageId },
                            "[Redis Streams] Lote de caducidad inválido o vacío, se omite"
                        );
                        return;
                    }

                    let failed = 0;
                    let sent = 0;

                    for (const item of batch) {
                        // Se declara fuera del try para poder liberarla en el catch
                        let marked = false;

                        try {
                            if (!item.userId || !Array.isArray(item.products) || item.products.length === 0) {
                                continue;
                            }

                            // Sin token = alertas apagadas: se omite sin error
                            const token = await this.notificationStore.getUserToken(item.userId);
                            if (!token) continue;

                            // Reservamos la marca. Si ya existe, este aviso ya se envió (reintento del lote)
                            marked = await this.notificationStore.tryMarkExpirySent(item.userId, timeOfDay);
                            if (!marked) continue;

                            await this.notification.sendExpiryNotification(token, item.products, timeOfDay);
                            sent++;
                        } catch (error) {
                            failed++;
                            Logger.error(
                                { messageId: event.messageId, userId: item.userId, err: error },
                                "[Redis Handler] Falló el aviso de caducidad de un usuario"
                            );

                            // Liberamos la marca para que el reintento sí lo vuelva a intentar
                            if (marked) {
                                await this.notificationStore
                                    .clearExpirySent(item.userId, timeOfDay)
                                    .catch(() => {});
                            }
                        }
                    }

                    // Si alguno falló, no hay XACK. En el reintento, los ya enviados se saltan por la marca
                    if (failed > 0) {
                        throw new Error(`${failed} aviso(s) de caducidad fallaron en el lote`);
                    }

                    Logger.info(
                        { messageId: event.messageId, timeOfDay, users: batch.length, sent },
                        "[Redis Streams] Lote de caducidad procesado correctamente"
                    );
                    break;
                }

                default: {
                    // Evento de otro servicio: lo ignoramos sin lanzar error
                    // para que el Worker lo confirme (XACK) y no quede pendiente.
                    const unknownEvent = event as RedisEvent;
                    Logger.debug(
                        { messageId: unknownEvent.messageId, nameEvent: unknownEvent.nameEvent },
                        "[Redis Handler] Evento ignorado: no pertenece a notificaciones"
                    );
                    return;
                }
            }
        } catch (error) {
            Logger.error(
                {
                    stream: event.streamName,
                    nameEvent: event.nameEvent,
                    messageId: event.messageId,
                    err: error,
                },
                "[Redis Handler] Error al procesar el evento"
            );

            // Propagamos el error para que el Worker no confirme el mensaje
            throw error;
        }
    }
}

export default RedisNotificationHandler;