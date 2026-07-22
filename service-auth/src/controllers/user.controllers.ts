import type { Request, Response } from "express";
import type { UserService } from "../services/user.services.js";
import { HttpError } from "../utils/http.error.js";

class UserController {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  public updateAccount = async (req: Request, res: Response): Promise<void> => {
    try {
   
      const { id, username, email, password, firstName, lastName } = req.body;

      const cleanData = {
        username,
        email,
        password,
        firstName,
        lastName,
      };

      const updateUser = await this.userService.updateUser(id, cleanData);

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
 public deleteUser = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
      
      const { id } = req.params;

      
      const deletedUser = await this.userService.deleteUser(id);
      res.setHeader("X-Freshia-User-Id", id);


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