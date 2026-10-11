// Aplicacion inicial de la aplicacion de freshia
import "dotenv/config";
import express, { type Express } from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "../config/swaggerConfig.js";
import prismaDB from "../lib/prismaGlobal.js";
import Logger from "../config/logs.js";

// Importaciones de Categoría
import CategoryController from "./controllers/category.controllers.js";
import CategoryRepository from "./repository/category.repository.js";
import CategoryService from "./services/category.services.js";
import { CategoryRouter } from "./routes/category.routes.js";

// Importaciones de Ubicaciones
import LocationStorageController from "./controllers/locationStorage.controllers.js";
import LocationStorageService from "./services/locationStorage.services.js";
import LocationStorageRepository from "./repository/locationStorage.repository.js";
import { LocationStorageRouter } from "./routes/locationStorage.routes.js";

// Importaciones de Productos del Catálogo Maestro
import InventoryProductController from "./controllers/inventoryProduct.controllers.js";
import InventoryProductRepository from "./repository/inventoryProduct.repository.js";
import InventoryProductService from "./services/inventoryProduct.services.js";
import { InventoryProductRouter } from "./routes/inventoryProduct.routes.js";

// Importaciones de los Productos del Usuario (Despensa)
import ProductUserRepository from "./repository/productUser.repository.js";
import ProductUserController from "./controllers/productUser.controllers.js";
import ProductUserService from "./services/productUser.services.js";
import { ProductuUserInventoryRoute } from "./routes/productUser.routes.js";

// Importaciones de Redis
import RedisClient from "../infrastructure/redis/redis.client.js";
import RedisConsumer from "../infrastructure/redis/redis.consumer.js";
import RedisPublisher from "../infrastructure/redis/redis.publisher.js";
import RedisHandler from "../events/redis.event.handler.js";
import RedisWorker from "../events/redis.worker.js";

// EL JOB
import InventoryExpiryJob from "./job/inventory.notification.job.js";

class App {
  private app: Express;
  private port: number;
  private inventoryWorker!: RedisWorker;
  private inventoryJob!: InventoryExpiryJob;
  private redisHost: string;
  private redisPort: number;

  constructor(port: number, redisHost: string, redisPort: number) {
    this.app = express();
    this.port = port;
    this.redisHost = redisHost;
    this.redisPort = redisPort;

    this.initializeMiddlewares();
    this.initializeSwagger();
    this.initializeModulesAndRoutes();
  }

  private initializeMiddlewares(): void {
    this.app.use(morgan("dev"));
    this.app.use(cors());
    this.app.use(express.json());
  }

  private initializeSwagger(): void {
    setupSwagger(this.app);
  }

  private initializeModulesAndRoutes(): void {
    // 1. Categorías
    const categoryRepo = new CategoryRepository(prismaDB);
    const categoryService = new CategoryService(categoryRepo);
    const categoryCtrl = new CategoryController(categoryService);
    const categoryRouter = new CategoryRouter(categoryCtrl);

    // 2. Ubicaciones
    const locationRepo = new LocationStorageRepository(prismaDB);
    const locationService = new LocationStorageService(locationRepo);
    const locationCtrl = new LocationStorageController(locationService);
    const locationRouter = new LocationStorageRouter(locationCtrl);

    // 3. Productos del Catálogo (Inventario Maestro)
    const inventoryRepo = new InventoryProductRepository(prismaDB);
    const inventoryService = new InventoryProductService(inventoryRepo);
    const inventoryCtrl = new InventoryProductController(inventoryService);
    const inventoryRouter = new InventoryProductRouter(inventoryCtrl);

    // 4. Productos de Usuario (Inyección de los 3 repositorios requeridos)
    const productUserRepo = new ProductUserRepository(prismaDB);
    const productUserService = new ProductUserService(productUserRepo, locationRepo, inventoryRepo);
    const productUserCtrl = new ProductUserController(productUserService);
    const productUserRouter = new ProductuUserInventoryRoute(productUserCtrl); 

    // 5. Configuración de Redis, Worker y Job
    const redisClient = new RedisClient(this.redisPort, this.redisHost);
    const redisPublisher = new RedisPublisher(redisClient);
    const redisConsumer = new RedisConsumer(redisClient);
    const redisHandler = new RedisHandler(locationService);

    this.inventoryJob = new InventoryExpiryJob(redisPublisher, productUserService);
    this.inventoryWorker = new RedisWorker(redisConsumer, redisHandler);

    // 6. Montaje de Rutas HTTP
    this.app.use("/freshia/inventory/category", categoryRouter.getRouter());
    this.app.use("/freshia/inventory/location-storage", locationRouter.getRouter());
    this.app.use("/freshia/inventory/inventory-product", inventoryRouter.getRouter());
    this.app.use("/freshia/inventory/product-user", productUserRouter.getRouter());
  }

  public async start(): Promise<void> {
    const server = this.app.listen(this.port, () => {
      Logger.info(`[HTTP] Servicio de Inventario corriendo en http://localhost:${this.port}`);
    });

    // Iniciar el Worker de eventos en segundo plano
    this.inventoryWorker.workerStartInventory().catch((err) => {
      Logger.fatal({ err }, "[Worker] Error irrecuperable en RedisWorker");
    });

    // Iniciar el Cron Job de alertas de caducidad
    this.inventoryJob.startInventoryExpiryCron();

    // Cierre ordenado (Graceful Shutdown)
    const shutdown = () => {
      Logger.info("[App] Deteniendo servicio...");
      this.inventoryWorker.stopWorkerInventory();
      this.inventoryJob.stopInventoryExpiryCron(); 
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