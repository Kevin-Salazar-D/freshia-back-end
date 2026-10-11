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
    this.initializeProxies(); // Proxies ANTES de parsear JSON
    this.initializeBFF();
    this.initializeSwagger();
  }

  private initializeMiddlewares(): void {
    this.app.use(morgan("dev"));

    // CORS configurado para admitir llamadas desde dispositivos móviles
    this.app.use(
      cors({
        origin: true,
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
      })
    );
  }

  private initializeProxies(): void {
    // Los proxies reciben el stream sin alterar
    this.app.use(["/freshia/auth", "/freshia/users"], authProxy);
    this.app.use(["/freshia/inventory"], inventoryProxy);
    this.app.use(["/freshia/ia"], IAProxy);
  }

  private initializeBFF(): void {
    const visionUrl = process.env.IA_SERVICE_URL || "http://localhost:4003";
    const inventoryUrl = process.env.INVENTORY_SERVICE_URL || "http://localhost:4002";

    const scanService = new ScanImageService(visionUrl, inventoryUrl);
    const scanController = new ScanImageController(scanService);
    const scanRouter = new ScanImageRouter(scanController);

    // express.json() se aplica localmente sólo a las rutas del BFF
    this.app.use("/freshia/bff", express.json(), scanRouter.getRouter());
  }

  private initializeSwagger(): void {
    setupSwagger(this.app);
  }

  public async start(): Promise<void> {
    const server = this.app.listen(this.portAuth, "0.0.0.0", () => {
      Logger.info(
        `[HTTP] API Gateway corriendo en http://0.0.0.0:${this.portAuth}`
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