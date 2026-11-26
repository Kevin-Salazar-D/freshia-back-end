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

                    const validItems = batch.filter(
                        (item) => item.userId && Array.isArray(item.products) && item.products.length > 0
                    );
                    if (validItems.length === 0) return;

                    // 1. Consultar todos los tokens activos en un solo viaje a Redis
                    const userIds = [...new Set(validItems.map((item) => item.userId))];
                    const tokensByUser = await this.notificationStore.getTokensByUserIds(userIds);

                    const itemsWithToken = validItems.filter((item) => tokensByUser.has(item.userId));
                    if (itemsWithToken.length === 0) {
                        Logger.info(
                            { messageId: event.messageId, timeOfDay, users: batch.length, sent: 0 },
                            "[Redis Streams] Ningún usuario del lote tiene alertas activas"
                        );
                        return;
                    }

                    // 2. Reservar marcas de caducidad en lote (omite los ya enviados en reintentos)
                    const candidateIds = [...new Set(itemsWithToken.map((item) => item.userId))];
                    const reservedIds = await this.notificationStore.tryMarkExpirySentMany(
                        candidateIds,
                        timeOfDay
                    );
                    if (reservedIds.length === 0) {
                        Logger.info(
                            { messageId: event.messageId, timeOfDay, users: batch.length, sent: 0 },
                            "[Redis Streams] Todos los avisos del lote ya habían sido enviados"
                        );
                        return;
                    }

                    const reservedSet = new Set(reservedIds);
                    const itemsToSend = itemsWithToken.filter((item) => reservedSet.has(item.userId));

                    // 3. Enviar notificaciones y recolectar fallos
                    const failedUserIds: string[] = [];
                    let sent = 0;

                    for (const item of itemsToSend) {
                        const token = tokensByUser.get(item.userId);
                        if (!token) continue;

                        try {
                            await this.notification.sendExpiryNotification(token, item.products, timeOfDay);
                            sent++;
                        } catch (error) {
                            failedUserIds.push(item.userId);
                            Logger.error(
                                { messageId: event.messageId, userId: item.userId, err: error },
                                "[Redis Handler] Falló el aviso de caducidad de un usuario"
                            );
                        }
                    }

                    // 4. Liberar en lote solo las marcas que fallaron y evitar XACK para que reintente
                    if (failedUserIds.length > 0) {
                        await this.notificationStore
                            .clearExpirySentMany(failedUserIds, timeOfDay)
                            .catch(() => {});
                        throw new Error(`${failedUserIds.length} aviso(s) de caducidad fallaron en el lote`);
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