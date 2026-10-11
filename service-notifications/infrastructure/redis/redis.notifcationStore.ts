// infrastructure/redis/redis.notifcationStore.ts
import type RedisClient from "../redis/redis.client.js";
import type { NotificationUserHash, UserExpoToken } from "../../events/radis.typeRedis.js";
import Logger from "../../config/logs.js";

class RedisNotificationStore {
    // Índice de usuarios con alertas activas
    private static readonly ENABLED_SET = "notifications:enabled:users";

    // 20 horas: la marca expira antes de que toque el mismo aviso al día siguiente
    private static readonly EXPIRY_MARK_TTL_SECONDS = 72_000;

    private redisClient: RedisClient;

    constructor(redisClient: RedisClient) {
        this.redisClient = redisClient;
    }

    // Actualiza el token del usuario o lo agrega si no existe.
    public async updateUserToken(userID: string, expoPushToken: string, firstName?: string): Promise<void> {
        const client = this.redisClient.getClient();
        const key = this.getUserKey(userID);

        // Solo escribimos firstName si viene, para no pisar el existente
        const data: Partial<NotificationUserHash> = {
            userID,
            expoPushToken,
            enabled: "true",
            ...(firstName ? { firstName } : {}),
        };

        try {
            // multi: el hash y el Set se actualizan juntos
            const results = await client
                .multi()
                .hset(key, data)
                .sadd(RedisNotificationStore.ENABLED_SET, userID)
                .exec();

            this.assertMultiOk(results);
            Logger.info({ userID }, "[Notification Store] Token actualizado y alertas habilitadas");
        } catch (error) {
            Logger.error({ userID, err: error }, "[Notification Store] Error al actualizar el token");
            throw error;
        }
    }

    // Desactiva las alertas del usuario (conserva su nombre).
    public async desactivateUserToken(userID: string): Promise<void> {
        const client = this.redisClient.getClient();
        const key = this.getUserKey(userID);

        const data: Partial<NotificationUserHash> = {
            userID,
            expoPushToken: "",
            enabled: "false",
        };

        try {
            const results = await client
                .multi()
                .hset(key, data)
                .srem(RedisNotificationStore.ENABLED_SET, userID)
                .exec();

            this.assertMultiOk(results);
            Logger.info({ userID }, "[Notification Store] Alertas desactivadas");
        } catch (error) {
            Logger.error({ userID, err: error }, "[Notification Store] Error al desactivar las alertas");
            throw error;
        }
    }

    // Devuelve el token solo si las alertas están activas.
    public async getUserToken(userID: string): Promise<string | null> {
        const client = this.redisClient.getClient();
        const key = this.getUserKey(userID);

        try {
            const user = await client.hgetall(key);

            if (Object.keys(user).length === 0) return null;
            // Alertas desactivadas o sin token
            if (user.enabled !== "true" || !user.expoPushToken) return null;
            return user.expoPushToken;
        } catch (error) {
            Logger.error({ userID, err: error }, "[Notification Store] Error al consultar el token");
            throw error;
        }
    }

    // Devuelve los tokens de varios usuarios en un solo viaje a Redis.
    // Solo incluye a quienes tienen las alertas activas y un token.
    public async getTokensByUserIds(userIDs: string[]): Promise<Map<string, string>> {
        const tokens = new Map<string, string>();
        if (userIDs.length === 0) return tokens;

        const client = this.redisClient.getClient();

        try {
            const pipeline = client.pipeline();
            userIDs.forEach((id) => pipeline.hmget(this.getUserKey(id), "enabled", "expoPushToken"));
            const results = await pipeline.exec();

            if (!results) throw new Error("El pipeline de Redis fue abortado");

            results.forEach(([err, value], index) => {
                if (err) throw err;
                const [enabled, token] = value as (string | null)[];
                if (enabled === "true" && token) tokens.set(userIDs[index]!, token);
            });

            return tokens;
        } catch (error) {
            Logger.error({ users: userIDs.length, err: error }, "[Notification Store] Error al consultar tokens en lote");
            throw error;
        }
    }

    // Consulta si las alertas están habilitadas.
    public async isUserEnabled(userID: string): Promise<boolean> {
        const client = this.redisClient.getClient();
        const key = this.getUserKey(userID);

        try {
            const enabled = await client.hget(key, "enabled");
            return enabled === "true";
        } catch (error) {
            Logger.error({ userID, err: error }, "[Notification Store] Error al consultar el estado de las alertas");
            throw error;
        }
    }

    // Devuelve todos los usuarios con alertas activas (para el envío diario).
    public async getAllEnabledUsers(): Promise<UserExpoToken[]> {
        const client = this.redisClient.getClient();

        try {
            const ids = await client.smembers(RedisNotificationStore.ENABLED_SET);
            if (ids.length === 0) return [];

            // Un solo viaje a Redis para leer todos los hashes
            const pipeline = client.pipeline();
            ids.forEach((id) => pipeline.hgetall(this.getUserKey(id)));
            const results = await pipeline.exec();

            const users: UserExpoToken[] = [];
            results?.forEach(([err, user], index) => {
                const data = user as Record<string, string> | null;
                if (err || !data?.expoPushToken || data.enabled !== "true") return;

                users.push({
                    id: ids[index]!,
                    firstName: data.firstName ?? "",
                    expoPushToken: data.expoPushToken,
                });
            });

            return users;
        } catch (error) {
            Logger.error({ err: error }, "[Notification Store] Error al listar usuarios activos");
            throw error;
        }
    }

    // Reserva el aviso de caducidad de varios usuarios en un solo viaje.
    // Devuelve solo los usuarios cuya reserva es nueva (a esos sí hay que enviar).
    public async tryMarkExpirySentMany(userIDs: string[], timeOfDay: string): Promise<string[]> {
        if (userIDs.length === 0) return [];

        const client = this.redisClient.getClient();
        const reserved: string[] = [];
        let firstError: Error | null = null;

        try {
            const pipeline = client.pipeline();
            userIDs.forEach((id) =>
                // NX: solo escribe si no existe. EX: expira sola.
                pipeline.set(
                    this.getExpiryKey(id, timeOfDay),
                    "1",
                    "EX",
                    RedisNotificationStore.EXPIRY_MARK_TTL_SECONDS,
                    "NX"
                )
            );
            const results = await pipeline.exec();

            if (!results) throw new Error("El pipeline de Redis fue abortado");

            results.forEach(([err, value], index) => {
                if (err) {
                    firstError ??= err;
                    return;
                }
                if (value === "OK") reserved.push(userIDs[index]!);
            });
        } catch (error) {
            Logger.error({ timeOfDay, err: error }, "[Notification Store] Error al reservar avisos de caducidad");
            throw error;
        }

        if (firstError) {
            // Si algo falló, liberamos lo ya reservado para no dejar marcas sin envío
            await this.clearExpirySentMany(reserved, timeOfDay).catch(() => {});
            throw firstError;
        }

        return reserved;
    }

    // Libera las reservas de varios usuarios (para que el reintento sí los envíe).
    public async clearExpirySentMany(userIDs: string[], timeOfDay: string): Promise<void> {
        if (userIDs.length === 0) return;

        const client = this.redisClient.getClient();

        try {
            await client.del(...userIDs.map((id) => this.getExpiryKey(id, timeOfDay)));
        } catch (error) {
            Logger.error({ timeOfDay, err: error }, "[Notification Store] Error al liberar marcas de caducidad");
            throw error;
        }
    }

    // multi().exec() NO lanza si un comando falla: hay que revisar los resultados
    private assertMultiOk(results: [Error | null, unknown][] | null): void {
        if (!results) throw new Error("La transacción de Redis fue abortada");
        for (const [err] of results) {
            if (err) throw err;
        }
    }

    // Genera la clave que identifica al usuario en Redis.
    private getUserKey(userID: string): string {
        return `notifications:user:${userID}`;
    }

    // Clave de la marca de aviso de caducidad (una por usuario y momento del día).
    private getExpiryKey(userID: string, timeOfDay: string): string {
        return `notifications:sent:expiry:${userID}:${timeOfDay}`;
    }
}

export default RedisNotificationStore;