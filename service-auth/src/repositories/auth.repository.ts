import { PrismaClient } from "@prisma/client";
import type { User, CreateAccount, UpdateUser } from "../interfaces/auth.types.js";

class AuthRepository {
  // crear atributos
  private databasePrisma: PrismaClient;

  // constructor para instanciar en inyectar la db
  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  // validar si existe un usuario (Ideal para Login)
  public checkUserExists = async (email: string, username: string): Promise<User | null> => {
    const user = await this.databasePrisma.user.findFirst({
      where: {
        OR: [{ email: email }, { username: username }],
      },
    });

    return user;
  };

  
   // crear una cuenta
  public createAccount = async (data: CreateAccount): Promise<User> => {
    const newUser = await this.databasePrisma.user.create({
      data: {
        ...data,
      },
    });

    return newUser;
  };

  // verificar disponibilidad para registro (ideal para register)
  public isEmailOrUsernameTaken = async (email: string, username: string): Promise<boolean> => {
    console.log("este es el email y usernmae", email)
    console.log("este es el email y usernmae", username)

    // hacemos una consulta para verificar si ya existe previamente un username y un correo
    const count = await this.databasePrisma.user.count({
      where: {
        OR: [{ email: email }, { username: username }],
      }
    });

    return count > 0;
  }

}

export { AuthRepository };