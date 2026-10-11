// events/radis.typeRedis.ts

/**
 * Interfaz genérica para envolver cualquier evento
 * extraído de Redis Streams.
 */
interface RedisEvent<T = Record<string, any>> {
    messageId: string;
    streamName: string;
    nameEvent: string;
    data: T;
}

/**
 * Información de un usuario para las notificaciones.
 */
interface UserExpoToken {
    firstName: string;
    id: string;
    expoPushToken: string | null;
}

/**
 * Payload para enviar las notificaciones diarias.
 * (Se puede borrar cuando quites el case SEND_USERS_DATA_NOTIFICATION)
 */
interface UsersDataNotificationPayload {
    users: UserExpoToken[];
}

/**
 * Representación del usuario almacenado en Redis.
 */
interface NotificationUserHash {
    userID: string;
    expoPushToken: string;
    enabled: "true" | "false";
    firstName: string;
}

/**
 * Evento publicado cuando se actualiza el token del usuario.
 */
interface UserExpoTokenUpdatedPayload {
    userId: string;
    expoPushToken: string;
    firstName?: string;
}

/**
 * Evento publicado cuando el usuario desactiva las alertas.
 */
interface UserAlertsDisabledPayload {
    userId: string;
    firstName?: string;
}

/**
 * Momento del día en que inventory generó el aviso de caducidad.
 */
type TimeOfDay = "morning" | "afternoon";

/**
 * Producto por caducar, ya con los días restantes calculados por inventory.
 */
interface ExpiringProduct {
    name: string;
    quantity: number;
    daysLeft: number;
}

/**
 * Productos por caducar de un usuario.
 */
interface UserExpiringBatchItem {
    userId: string;
    products: ExpiringProduct[];
}

/**
 * Evento publicado por service-inventory con un lote de usuarios.
 */
interface InventoryProductsExpiringBatchPayload {
    batch: UserExpiringBatchItem[];
    timeOfDay: TimeOfDay;
}

/**
 * Eventos que ESTE servicio consume.
 */
type NotificationRedisEvent =
    | (RedisEvent<UsersDataNotificationPayload> & {
        nameEvent: "SEND_USERS_DATA_NOTIFICATION";
    })
    | (RedisEvent<UserExpoTokenUpdatedPayload> & {
        nameEvent: "USER_EXPO_TOKEN_UPDATED";
    })
    | (RedisEvent<UserAlertsDisabledPayload> & {
        nameEvent: "USER_ALERTS_DISABLED";
    })
    | (RedisEvent<InventoryProductsExpiringBatchPayload> & {
        nameEvent: "INVENTORY_PRODUCTS_EXPIRING_BATCH";
    });

/**
 * Payload encargado de solicitar el envío de una notificación push.
 */
interface SendNotificationPushPayload {
    expoTokenPush: string;
    title: string;
    body: string;
    data?: Record<string, any>;
}

/**
 * Payload emitido si Expo reporta que el token ya no es válido.
 */
interface InvalidateNotificationPushPayload {
    expoTokenPush: string;
    reason: string;
}

export type {
    RedisEvent,
    SendNotificationPushPayload,
    InvalidateNotificationPushPayload,
    UserExpoToken,
    NotificationUserHash,
    UsersDataNotificationPayload,
    UserExpoTokenUpdatedPayload,
    UserAlertsDisabledPayload,
    TimeOfDay,
    ExpiringProduct,
    UserExpiringBatchItem,
    InventoryProductsExpiringBatchPayload,
    NotificationRedisEvent,
};