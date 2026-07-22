import { PrismaClient } from "@prisma/client";
import type { User, CreateAccount, UpdateUser } from "../interfaces/auth.types.js";

class UserRepository {
  // crear atributos
  private databasePrisma: PrismaClient;

  // constructor para instanciar en inyectar la db
  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  
  // actualizar el perfil del usuario
  public updateUser = async (id: string, data: UpdateUser): Promise<User> => {
    const updatedUser = await this.databasePrisma.user.update({
      where: {
        id: id
      },
      data: {
        ...data
      }
    });
  
    return updatedUser; 
  }

  // verificar disponibilidad para actualizar perfil
  public isDataTakenByAnotherUser = async (userID: string, email?: string, username?: string): Promise<boolean> => {
    const orConditions = [];

    if (email) orConditions.push({ email: email });
    if (username) orConditions.push({ username: username });

    // Si no hay nada en el objeto, no hay datos tomados, devolvemos false directamente
    if (orConditions.length === 0) return false;

    // count() solo hace el conteo en la base de datos, ¡es súper rápido y ligero!
    const count = await this.databasePrisma.user.count({
      where: {
        OR: orConditions,
        NOT: {
          id: userID
        }
      }
    });

    return count > 0;
  }

}

export { UserRepository };