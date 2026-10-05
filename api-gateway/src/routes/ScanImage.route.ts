import { Router } from "express";
import multer from "multer";
import type ScanImageController from "../controllers/ScanImage.controllers";
import { verifyTokenAuthorization } from "../middlewares/auth.middleware";

// Configuración de Multer en memoria
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Límite de 10 MB
  },
});

class ScanImageRouter {
  private scanImageController: ScanImageController;
  private router: Router;

  constructor(scanImageController: ScanImageController) {
    this.router = Router();
    this.scanImageController = scanImageController;
    this.initializedRoutes();
  }

  public initializedRoutes(): void {
    this.router.post(
      "/scanProduct",
      verifyTokenAuthorization as any,
      upload.single("file"), 
      this.scanImageController.scanImage
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}

export default ScanImageRouter;