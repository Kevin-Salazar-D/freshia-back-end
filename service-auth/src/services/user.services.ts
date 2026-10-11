import type { UserRepository } from "../repositories/user.repository.js";
import type { UpdateUser, UserExpoToken} from "../interfaces/auth.types.js";
import { HttpError } from "../utils/http.error.js";
import RedisPublisher from "../../infrastructure/redis/redis.publisher.js";

class UserService {
  private repositoryDB: UserRepository;
  private redisPublisher: RedisPublisher;

  constructor(userRepository: UserRepository, redisPublisher: RedisPublisher) {
    this.repositoryDB = userRepository;
    this.redisPublisher = redisPublisher;
  }

  public async updateUser(id: string, data: UpdateUser) {
    // Verificamos que el email y el username no estén ocupados
    const existsUsernameEmail =
      await this.repositoryDB.isDataTakenByAnotherUser(
        id,
        data.email,
        data.username,
      );

    if (existsUsernameEmail) {
      throw new HttpError(
        409,
        "Email o username ya están registrados. Ingrese otro",
      );
    }
    // Actualizamos los datos del usuario
    const updatedUser = await this.repositoryDB.updateUser(id, data);

    return updatedUser;
  }

 public async deleteUser(id: string) {
    // verificamos que la cuenta no este inactiva
    const veryStatus = await this.repositoryDB.getStatusAccount(id);

    // si es null
    if (veryStatus === null) {
      throw new HttpError(404, "Error cuenta no encontrada");
    } else if (veryStatus === false) {
      throw new HttpError(409, "Cuenta ya desactivada");
    } else {
      // el borrado logico
      const deleteUser = await this.repositoryDB.deleteUser(id);

      return deleteUser;
    }
  }


public async addExpoTokenUser( userID: string, expoToken: string | null) {
  if (!userID || expoToken === undefined) {
    throw new HttpError( 400, "El ID de usuario y el token son requeridos.");
  }

  const result = await this.repositoryDB.addExpoTokenUser(userID,expoToken);

  //Si el token es null, las alertas se desactivaron.
  if (result.expoPushToken === null) {

    await this.redisPublisher.publishEvent(
      "freshia.events",
      "USER_ALERTS_DISABLED",
      { userId: userID},
    );
  } else {

    //Si existe un token, se registra o actualiza.
    await this.redisPublisher.publishEvent(
      "freshia.events",
      "USER_EXPO_TOKEN_UPDATED",
      {
        userId: result.id,
        expoPushToken: result.expoPushToken,
        firstName:result.firstName
      },
    );
  }

  //Devolvemos el resultado de la actualización.
  return result;
}

}

export { UserService };
