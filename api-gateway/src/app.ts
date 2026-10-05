import "dotenv/config";
import express, { type Express } from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "../config/swaggerConfig.js";
import Logger from "../config/logs.js";

// PROXIES
import authProxy from "./proxies/auth.proxy.js";
import inventoryProxy from "./proxies/inventory.proxy.js";
import IAProxy from "./proxies/ia.proxy.js";

// BFF / SCAN IMAGE
import ScanImageController from "./controllers/ScanImage.controllers.js";
import ScanImageService from "./services/ScanImage.services.js";
import ScanImageRouter from "./routes/ScanImage.route.js";

class App {
  private app: Express;
  private portAuth: number;

  constructor(portAuth: number) {
    this.app = express();
    this.portAuth = portAuth;

    this.initializeMiddlewares();
    this.initializeBFF();
    this.initializeProxies();
    this.initializeSwagger();
  }

  private initializeMiddlewares(): void {
    this.app.use(morgan("dev"));
    this.app.use(cors());
    this.app.use(express.json());
  }

  private initializeBFF(): void {
    const visionUrl = process.env.IA_SERVICE_URL || "http://localhost:4003";
    const inventoryUrl = process.env.INVENTORY_SERVICE_URL || "http://localhost:4002";

    const scanService = new ScanImageService(visionUrl, inventoryUrl);
    const scanController = new ScanImageController(scanService);
    const scanRouter = new ScanImageRouter(scanController);

    // Montaje del BFF en su prefijo dedicado
    this.app.use("/freshia/bff", scanRouter.getRouter());
  }

  private initializeProxies(): void {
    this.app.use(["/freshia/auth", "/freshia/users"], authProxy);
    this.app.use(["/freshia/inventory"], inventoryProxy);
    this.app.use(["/freshia/ia"], IAProxy);
  }

  private initializeSwagger(): void {
    setupSwagger(this.app);
  }

  public async start(): Promise<void> {
    const server = this.app.listen(this.portAuth, () => {
      Logger.info(
        `[HTTP] API Gateway corriendo en http://localhost:${this.portAuth}`
      );
    });

    const shutdown = async () => {
      Logger.info("[App] Deteniendo API Gateway...");

      server.close(() => {
        Logger.info("[App] Conexiones HTTP cerradas.");
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  }
}

export default App;