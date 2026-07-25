// Este archivo son los controladores de la API
import type { Request, Response } from "express";
import type { AuthService } from "../services/auth.services.js";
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
      const { username, email, password, firstName, lastName, phoneNumber } = req.body;
      

      // Formateamos el objeto
      const cleanData = {
        username,
        firstName,
        lastName,
        email,
        password,
        phoneNumber
      };
      // Usamos nuestro servicio inyectado para agregar una cuenta
     const { newUser, token } = await this.authService.registerUser(cleanData);

      //mandamos el ID para registrarlo en los LOGS
      res.setHeader("X-Freshia-User-Id", newUser.id);

      //devolvemos el token
      res.status(201).json({
        success: true,
        message: "Cuenta creada correctamente",
        userId: newUser.id,
        toke: token
      });

    } catch (error: unknown) {
      // Capturamos el error ya previsto
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      // Si es un error desconocido lo registramos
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

      //ingresamos a la cuenta
      const {user, token} = await this.authService.login(cleanData);
      res.setHeader("X-Freshia-User-Id", user.id);

      res.status(200).json({
        success: true,
        message: "Has entrado correctamente a tu cuenta",
        user: user,
        token: token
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
