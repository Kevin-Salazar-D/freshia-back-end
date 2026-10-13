// Este archivo son los controladores de la API
import type { Request, Response } from "express";
import type { AuthService } from "../services/auth.services.js";
import type { AuthRequest, DataUnique } from "../interfaces/auth.types.js";
import { HttpError } from "../utils/http.error.js";

class AuthController {
  // Atributos para el controlador
  private authService: AuthService;

  // Constructor
  constructor(authService: AuthService) {
    this.authService = authService;
  }

  public registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
      // Extraemos los datos del body
      const { username, email, password, firstName, lastName, phoneNumber } =
        req.body;

      // Formateamos el objeto
      const cleanData = {
        username,
        firstName,
        lastName,
        email,
        password,
        phoneNumber,
      };

      // Usamos nuestro servicio inyectado para agregar una cuenta
      const { newUser, token } = await this.authService.registerUser(cleanData);

      // Mandamos el ID para registrarlo en los LOGS
      res.setHeader("X-Freshia-User-Id", newUser.id);

      // Devolvemos el token
      res.status(201).json({
        success: true,
        message: "Cuenta creada correctamente",
        user: newUser,
        token: token,
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      // Extraemos los datos de la petición
      const { email, password, username } = req.body;

      // Formateamos los datos
      const cleanData = {
        email,
        password,
        username,
      };

      // Ingresamos a la cuenta
      const { userWithoutPassword, token } = await this.authService.login(cleanData);
      res.setHeader("X-Freshia-User-Id", userWithoutPassword.id);

      res.status(200).json({
        success: true,
        message: "Has entrado correctamente a tu cuenta",
        user: userWithoutPassword,
        token: token,
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  // Inicio de sesión y registro automático con Google
  public loginWithGoogle = async (req: Request, res: Response): Promise<void> => {
    try {
      const { idToken } = req.body;

      if (!idToken) {
        throw new HttpError(400, "El token de Google es obligatorio");
      }

      const { userWithoutPassword, token } = await this.authService.loginWithGoogle(idToken);
      res.setHeader("X-Freshia-User-Id", userWithoutPassword.id);

      res.status(200).json({
        success: true,
        message: "Has entrado correctamente con Google",
        user: userWithoutPassword,
        token: token,
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  // Función para obtener los datos del perfil
  public getProfileUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) 
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      
      // Obtenemos el ID por el JWT
      const userID = req.user.id_user;

      // Obtenemos los datos del usuario
      const getProfile = await this.authService.getProfileUser(userID);
      res.setHeader("X-Freshia-User-Id", userID);

      res.status(200).json({
        success: true,
        message: "Datos del usuario",
        user: getProfile,
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public dataUnique = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, phoneNumber, username } = req.body;

      // Declaramos la interfaz para ingresar los datos en cleanData
      const cleanData: DataUnique = {
        email,
        phoneNumber,
        username,
      };
   
      const verify = await this.authService.dataUnique(cleanData);

      res.status(200).json({
        success: true,
        message: verify ? "Estos datos ya están en uso" : "Datos disponibles",
        status: verify,
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };
}

export { AuthController };