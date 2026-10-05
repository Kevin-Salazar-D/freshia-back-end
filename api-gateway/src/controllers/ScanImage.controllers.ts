import type { Response } from "express";
import type { AuthRequest, ScannedInventoryProduct } from "../interfaces/types";
import type ScanImageService from "../services/ScanImage.services";
import Logger from "../../config/logs";
import { HttpError } from "../utils/http.error";

class ScanImageController {
  private scanImageService: ScanImageService;

  constructor(scanImageService: ScanImageService) {
    this.scanImageService = scanImageService;
  }

  scanImage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const file = req.file;

      // Validar que Multer haya procesado el archivo en memoria
      if (!file) {
        throw new HttpError(400, "No se proporcionó ningún archivo de imagen.");
      }

      //Extraer el token que ya validó el middleware
      const authToken = req.headers.authorization;
      if (!authToken) {
        throw new HttpError(401, "Token de autorización no presente.");
      }

      Logger.info(`[ScanImageController] Procesando escaneo para usuario: ${req.user?.id_user || "anónimo"}`);

      const products: ScannedInventoryProduct[] = await this.scanImageService.scanImageProduct(
        file.buffer,
        file.originalname,
        file.mimetype,
        authToken
      );

      res.status(200).json({
        success: true,
        message: "Escaneo completado exitosamente.",
        total: products.length,
        data: products,
      });
      
    } catch (error: any) {
      if (error instanceof HttpError) {
        Logger.warn(`[ScanImageController HttpError ${error.statusCode}]: ${error.message}`);
        res.status(error.statusCode).json(error.formatErrorJson());
        return;
      }

      Logger.error(`[ScanImageController Error Inesperado]: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Error interno del servidor al procesar el escaneo.",
      });
    }
  };
}

export default ScanImageController;