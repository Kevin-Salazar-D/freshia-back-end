import type { AuthRepository } from "../repositories/auth.repository.js";
import type RedisPublisher from "../../infrastructure/redis/redis.publisher.js";
import type { CreateAccount, LoginUser, CheckSesion, DataUnique } from "../interfaces/auth.types.js";
import { verifyUser } from "../utils/auth.verify.js";
import { HttpError } from "../utils/http.error.js";
import { generateTokenSesion } from "../utils/auth.generateToken.js";
import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import crypto from "crypto";

class AuthService {
  private repositoryDB: AuthRepository;
  private redisPublisher: RedisPublisher;
  private googleClient: OAuth2Client;

  constructor(authRepository: AuthRepository, redisPub: RedisPublisher) {
    this.repositoryDB = authRepository;
    this.redisPublisher = redisPub;
    this.googleClient = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);
  }

  public async registerUser(data: CreateAccount) {
    const isDuplicate = await this.dataUnique({ 
      email: data.email, 
      username: data.username, 
      phoneNumber: data.phoneNumber 
    });

    if (isDuplicate) {
      throw new HttpError(409, "El usuario, correo o teléfono ya se encuentran registrados. Intente con otros.");
    }

    const saltHash: string = await bcrypt.genSalt(10);
    const passHash: string = await bcrypt.hash(data.password, saltHash);
     
    const dataToSave = {
      ...data,
      password: passHash
    };

    const newUser = await this.repositoryDB.createAccount(dataToSave);

    await this.redisPublisher.publishEvent(
      "freshia.events",
      "USER_CREATED",
      { id_user: newUser.id }
    );

    const dataToken = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      suscriptionType: newUser.suscriptionType 
    };

    const token = generateTokenSesion(dataToken);

    return {
      newUser,
      token
    };
  }

  public async login(data: LoginUser) {
    const user = await this.repositoryDB.checkUserExists(data.email, data.username);

    if (!user) {
      throw new HttpError(404, "Error: no se encontró la cuenta, intente de nuevo");
    }
    
    const accessUser = await verifyUser(user, data.email, data.password);

    if (!accessUser) {
      throw new HttpError(401, "Credenciales inválidas");
    }

    const dataToken = {
      id: user.id,
      username: user.username,
      email: user.email,
      suscriptionType: user.suscriptionType 
    };
  
    const { password, ...userWithoutPassword } = user;
    const token = generateTokenSesion(dataToken);

    return {
      userWithoutPassword,
      token
    };
  }

// Autenticación con Google (Inicio de sesión y Registro automático)
  // Autenticación con Google (Inicio de sesión y Registro automático)
  public async loginWithGoogle(idToken: string) {
    if (!idToken) {
      throw new HttpError(400, "El token de Google es obligatorio");
    }

    let payload;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_WEB_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      throw new HttpError(401, "Token de autenticación de Google inválido o expirado");
    }

    if (!payload || !payload.email) {
      throw new HttpError(400, "No fue posible obtener el correo desde el perfil de Google");
    }

    const { email, given_name, family_name, name } = payload;

    // 1. Buscamos si el usuario ya existe en la base de datos
    const existingUser = await this.repositoryDB.checkUserExists(email, "");

    // CASO A: El usuario ya existe -> Generamos token y retornamos
    if (existingUser) {
      const { password, ...userWithoutPassword } = existingUser;

      const dataToken = {
        id: userWithoutPassword.id,
        username: userWithoutPassword.username,
        email: userWithoutPassword.email,
        suscriptionType: userWithoutPassword.suscriptionType,
      };

      const token = generateTokenSesion(dataToken);

      return {
        userWithoutPassword,
        token,
      };
    }

    // CASO B: El usuario es nuevo -> Lo registramos automáticamente
    const baseUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20);
    const uniqueUsername = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;

    const randomPassword = crypto.randomBytes(16).toString("hex");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(randomPassword, salt);

    const firstName = (given_name || (name ? name.split(" ")[0] : "Usuario")).slice(0, 50);
    const lastName = (family_name || (name ? name.split(" ").slice(1).join(" ") : "Freshia") || "Freshia").slice(0, 50);

    const newUserData: CreateAccount = {
      email,
      username: uniqueUsername,
      firstName,
      lastName,
      password: hashedPassword,
      phoneNumber: null,
    };

    // createAccount ya retorna al usuario sin password
    const newUser = await this.repositoryDB.createAccount(newUserData);

    await this.redisPublisher.publishEvent(
      "freshia.events",
      "USER_CREATED",
      { id_user: newUser.id }
    );

    const dataToken = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      suscriptionType: newUser.suscriptionType,
    };

    const token = generateTokenSesion(dataToken);

    return {
      userWithoutPassword: newUser,
      token,
    };
  }

  public async getProfileUser(id: string): Promise<CheckSesion> {
    if (!id) {
      throw new HttpError(400, "Se requiere un ID de usuario válido");
    }

    const getDataUser = await this.repositoryDB.getProfileUser(id);

    if (!getDataUser) {
      throw new HttpError(404, "Usuario no encontrado en el sistema");
    }

    return getDataUser;
  }

  public async dataUnique(data: DataUnique): Promise<boolean> {
    const cleanData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== undefined)
    );
    
    const hasData = Object.keys(cleanData).length > 0; 

    if (!hasData) {
      throw new HttpError(400, "Datos vacíos, intente de nuevo");
    }

    const verifyDataUnique = await this.repositoryDB.dataUnique(data);

    return verifyDataUnique;
  }
}

export { AuthService };