import type { Request, Response } from "express";
import type LocationStorageService from "../services/locationStorage.services.js";
import { HttpError } from "../utils/http.error.js";
import handlePrismaError from "../utils/prisma.error.js";

class LocationStorageController {
  
  private locationStorageService: LocationStorageService;

  constructor(locationStorageService: LocationStorageService) {
    this.locationStorageService = locationStorageService;
  }

  public createLocationStorage = async (req: Request, res: Response): Promise<void> => {
    try {
      // Extraemos name y userID directamente del body
      const { name, userID } = req.body;
      
      const cleanData = { name, userID };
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

  public updateLocationStorage = async (req: Request, res: Response): Promise<void> => {
    try {
      // Extraemos id, name y userID del body
      const { id, name, userID } = req.body;
      
      const cleanData = { name, userID };
      
      await this.locationStorageService.updateLocationStorage(id, cleanData);
      
      res.setHeader("X-Freshia-update-location", id);

      res.status(200).json({ 
        status: "success", 
        message: "Locación actualizada correctamente",
        data: { id, name } 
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

  public deleteLocationStorage = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      // Extraemos userID del body para poder hacer la prueba
      const { userID } = req.body;
      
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

  public getLocationStorage = async (req: Request, res: Response): Promise<void> => {
    try {
      // Extraemos userID del body para esta rama temporal
      const { userID } = req.body;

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