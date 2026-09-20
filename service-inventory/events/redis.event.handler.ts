import type LocationStorageService from "../src/services/locationStorage.services.js";
import type { UserCreatedPayload, RadisEvent } from "./radis.typeRedis.js";
import Logger from "../config/logs.js";

class RedisHandler {
  private location: LocationStorageService;

  constructor(location: LocationStorageService) {
    this.location = location;
  }

  public async dispatchEvent(event: RadisEvent<UserCreatedPayload>): Promise<void> {
    try {
      switch (event.nameEvent) {
        case "USER_CREATED":
          Logger.info(
            { userId: event.data.id_user },
            "[Redis Streams] Creando ubicaciones iniciales para el usuario"
          );

          await Promise.all([
            this.location.createLocationStorage({
              name: "Refri principal",
              userID: event.data.id_user,
              isRefrigerated: true,
            }),
            this.location.createLocationStorage({
              name: "Congelador",
              userID: event.data.id_user,
              isRefrigerated: true,
            }),
            this.location.createLocationStorage({
              name: "Alacena",
              userID: event.data.id_user,
              isRefrigerated: false,
            }),
          ]);
          break;

        default:
          Logger.warn(
            { nameEvent: event.nameEvent, messageId: event.messageId },
            "[Redis Streams] Evento ignorado: no hay acción asociada"
          );
          break;
      }
    } catch (error) {
      Logger.error(
        { stream: event.streamName, messageId: event.messageId, err: error },
        "[Redis Handler] Error al procesar el evento"
      );
      // Re-lanzar el error evita que el llamador haga XACK si la BD falló
      throw error;
    }
  }
}

export default RedisHandler;