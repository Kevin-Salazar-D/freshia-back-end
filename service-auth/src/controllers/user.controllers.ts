import type { Response } from "express";
import type { UserService } from "../services/user.services.js";
import { HttpError } from "../utils/http.error.js";
import type{ AuthRequest } from "../interfaces/auth.types.js";

class UserController {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  public updateAccount = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
   
      const { username, email, password, firstName, lastName, phoneNumber } = req.body;

       if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }

      //obtenemos el id del User por su token
      const idUser = req.user.id_user;
      
      const cleanData = {
        username,
        email,
        password,
        firstName,
        lastName,
        phoneNumber
      };

      const updateUser = await this.userService.updateUser(idUser, cleanData);

      res.setHeader("X-Freshia-User-Id", updateUser.id);

      res.status(200).json({
        success: true,
        message: "Datos del usuario han sido actualizados",
        user: updateUser,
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

  //controlador de borrado logico
 public deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      
      if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }
      
      const userID = req.user.id_user;      
      const deletedUser = await this.userService.deleteUser(userID);
      res.setHeader("X-Freshia-User-Id", userID);


      res.status(200).json({
        success: true,
        deletedUser: deletedUser,
        message: "La cuenta ha sido desactivada correctamente",
      });
      
    } catch (error: unknown) {
      
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
      });
    }
  };
}

export { UserController };