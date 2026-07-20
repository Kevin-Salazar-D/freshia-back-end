import { PrismaClient } from "@prisma/client";
import type { User, CreateAccount } from "../interfaces/auth.types.js";

class AuthRepository {
  //crear atributos
  private databasePrisma: PrismaClient;

  //constructor para instaciar en inyectar la db
  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  //crear una cuenta
  public createAccount = async (data: CreateAccount): Promise<User> => {
    const newUser = await this.databasePrisma.user.create({
      data: {
        ...data,
      },
    });

    return newUser;
  };

  //valdiar si existe un usuario
  public checkUserExists = async (email: string, username: string): Promise<User | null> => {
    const user = await this.databasePrisma.user.findFirst({
      where: {
        OR: [{ email: email }, { username: username }],
      },
    });

    return user;
  };
}

export { AuthRepository };
