import type { Request, Response } from "express";
import type LocationStorageService from "../services/locationStorage.services.js";
import { HttpError } from "../utils/http.error.js";
import type { AuthRequest } from "../interfaces/inventory.interfaces.js";

import handlePrismaError from "../utils/prisma.error.js";

class LocationStorageController {
  
  private locationStorageService: LocationStorageService;

  constructor(locationStorageService: LocationStorageService) {
    this.locationStorageService = locationStorageService;
  }

  public createLocationStorage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }
      
      const userID = req.user.id_user; 
      const { name, isRefrigerated } = req.body;
      
      const cleanData = { name, userID,isRefrigerated };
      const newLocation = await this.locationStorageService.createLocationStorage(cleanData);
      
      res.setHeader("X-Freshia-Location-Id", newLocation.id);

      res.status(201).json({ 
        status: "success", 
        message: "Locación creada correctamente",
        data: newLocation 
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

  public updateLocationStorage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
       if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }
      
      const userID = req.user.id_user; 
      const { id, name, isRefrigerated } = req.body;
      
      const cleanData = { name, userID,isRefrigerated };
      
      await this.locationStorageService.updateLocationStorage(id, cleanData);
      
      res.setHeader("X-Freshia-update-location", id);

      res.status(200).json({ 
        status: "success", 
        message: "Locación actualizada correctamente",
        data: { id, name, isRefrigerated } 
      });

    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      const errorPrisma = handlePrismaError(error, res, "Error en base de datos al actualizar la locación.");
      if (errorPrisma) return;

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public deleteLocationStorage = async (req: AuthRequest<{ id: string }>, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }
      
      const userID = req.user.id_user; 
      const { id } = req.params;
  
      await this.locationStorageService.deleteLocationStorage(id, userID);

      res.setHeader("X-Freshia-delete-location", id);

      res.status(200).json({ 
        status: "success", 
        message: "Locación eliminada correctamente"
      });
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      const errorPrisma = handlePrismaError(error, res, "Error en base de datos al eliminar la locación.");
      if (errorPrisma) return;

      res.status(500).json({
        message: "Error interno del servidor",
        success: false,
      });
    }
  };

  public getLocationStorage = async (req: AuthRequest , res: Response): Promise<void> => {
    try {
      // Extraemos userID del body para esta rama temporal
     if (!req.user) {
        throw new HttpError(401, "Error de autenticación. Usuario no encontrado en la petición.");
      }
      
      const userID = req.user.id_user; 

      const location = await this.locationStorageService.getLocationStorage(userID);
      
      res.status(200).json({ 
        status: "success", 
        message: "Todas las locaciones disponibles",
        data: location 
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

export default LocationStorageController;