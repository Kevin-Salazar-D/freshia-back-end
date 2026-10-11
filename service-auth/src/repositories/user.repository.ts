import { PrismaClient } from "@prisma/client";
import type {
  User,
  UpdateUser,
  UserExpoToken,
} from "../interfaces/auth.types.js";


class UserRepository {
  // crear atributos
  private databasePrisma: PrismaClient;

  // constructor para instanciar en inyectar la db
  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  //borrado usuario logico
  public deleteUser = async (id: string): Promise<boolean> => {
    await this.databasePrisma.user.update({
      where: {
        id: id,
      },
      data: {
        isActive: false,
      },
      select: {
        id: true,
      },
    });

    return true;
  };

  // actualizar el perfil del usuario
  public updateUser = async (id: string, data: UpdateUser) => {
    const updatedUser = await this.databasePrisma.user.update({
      where: {
        id: id,
      },
      data: {
        ...data,
      },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        email: true,
        phoneNumber: true,
        expoPushToken: true,
        suscriptionType: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  };

  public getStatusAccount = async (id: string): Promise<boolean | null> => {
    const userStatus = await this.databasePrisma.user.findUnique({
      where: {
        id: id,
      },
      select: {
        isActive: true, // Solo traemos esta columna
      },
    });

    return userStatus?.isActive ?? null;
  };

  // verificar disponibilidad para actualizar perfil
  public isDataTakenByAnotherUser = async (
    userID: string,
    email?: string,
    username?: string,
  ): Promise<boolean> => {
    const orConditions = [];

    if (email) orConditions.push({ email: email });
    if (username) orConditions.push({ username: username });

    // Si no hay nada en el objeto, no hay datos tomados, devolvemos false directamente
    if (orConditions.length === 0) return false;

    // count() solo hace el conteo en la base de datos, es súper rápido y ligero
    const count = await this.databasePrisma.user.count({
      where: {
        OR: orConditions,
        NOT: {
          id: userID,
        },
      },
    });

    return count > 0;
  };

  public getUsersExpoToken = async (): Promise<UserExpoToken[]> => {
    //obtenemmos todos los usuarioa
    const result = await this.databasePrisma.user.findMany({
      where: {
        expoPushToken: {
          not: null,
        },
        isActive: true,
      },
      select: {
        id: true,
        expoPushToken: true,
        firstName: true,
      },
    });

    return result;
  };

  //agregar el token de expoToken
  public addExpoTokenUser = async (
    userID: string,
    expoToken: string | null,
  ): Promise<UserExpoToken> => {
    const updated = await this.databasePrisma.user.update({
      where: {
        id: userID,
      },
      data: {
        expoPushToken: expoToken,
      },
      select: {
        id: true,
        expoPushToken: true,
        firstName: true,
      },
    });

    return updated;
  };
}

export { UserRepository };
