import { PrismaClient } from "@prisma/client";
import type {
  User,
  CreateAccount,
  CheckSesion,
  DataUnique
} from "../interfaces/auth.types.js";

class AuthRepository {
  // crear atributos
  private databasePrisma: PrismaClient;

  // constructor para instanciar en inyectar la db
  constructor(databasePrisma: PrismaClient) {
    this.databasePrisma = databasePrisma;
  }

  // validar si existe un usuario (Ideal para Login)
    public checkUserExists = async (
    email: string,
    username: string,
  ): Promise<User | null> => {
    const user = await this.databasePrisma.user.findFirst({
      where: {
        OR: [{ email: email }, { username: username }],
      },
    });

    return user;
  };

  // crear una cuenta
 public createAccount = async (data: CreateAccount): Promise<Omit<User, 'password'>> => {
  const newUser = await this.databasePrisma.user.create({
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
      // Al omitir password aquí, la base de datos nunca lo retorna
    },
  });

  return newUser;
};

  //obtener los datos mas importantes del usuario
  public getProfileUser = async (id: string): Promise<CheckSesion | null> => {
    const getUser = await this.databasePrisma.user.findUnique({
      where: {
        id: id,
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
        isActive:true,
        createdAt: true,
        updatedAt: true,
    },
    });

    // 2. Retornamos el resultado (puede ser el objeto o null)
    return getUser;
  };
  // verificar disponibilidad para registro (ideal para register)
  public isEmailOrUsernameTaken = async (
    email: string,
    username: string,
  ): Promise<boolean> => {
    // hacemos una consulta para verificar si ya existe previamente un username y un correo
    const count = await this.databasePrisma.user.count({
      where: {
        OR: [{ email: email }, { username: username }],
      },
    });

    return count > 0;
  };

  //funcion para vlaidar que los datos no se dupliquen
  public dataUnique = async(data: DataUnique): Promise<boolean>=>{

    //trasformamos el objeto data a un arreglo
   const conditions = Object.entries(data).map(([key, value]) => ({ [key]: value }));

   const verifyData = await this.databasePrisma.user.findFirst({
        where: {
            OR: conditions
        }
    });

    return verifyData !=null;
  }
}

export { AuthRepository };
