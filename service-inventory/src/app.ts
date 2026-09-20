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

// Importaciones de Productos
import InventoryProductController from "./controllers/inventoryProduct.controllers.js";
import InventoryProductRepository from "./repository/inventoryProduct.repository.js";
import InventoryProductService from "./services/inventoryProduct.services.js";
import { InventoryProductRouter } from "./routes/inventoryProduct.routes.js";

// Importaciones de los productos de usuarios
import ProductUserRepository from "./repository/productUser.repository.js";
import ProductUserController from "./controllers/productUser.controllers.js";
import ProductUserService from "./services/productUser.services.js";
import { ProductInventaryRouter } from "./routes/productUser.routes.js";

// Importaciones de Redis
import RedisClient from "../infrastructure/redis/redis.client.js";
import RedisConsumer from "../infrastructure/redis/redis.consumer.js";
import RedisHandler from "../events/redis.event.handler.js";
import RedisWorker from "../events/redis.worker.js";

class App {
  private app: Express;
  private port: number;
  private inventoryWorker!: RedisWorker;
  private redisHost: string;
  private redisPort: number;

  // Solo pides variables de configuración; el resto se construye internamente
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

    // 3. Productos del Inventario
    const inventoryRepo = new InventoryProductRepository(prismaDB);
    const inventoryService = new InventoryProductService(inventoryRepo);
    const inventoryCtrl = new InventoryProductController(inventoryService);
    const inventoryRouter = new InventoryProductRouter(inventoryCtrl);

    // 4. Productos de Usuario
    const productUserRepo = new ProductUserRepository(prismaDB);
    const productUserService = new ProductUserService(productUserRepo);
    const productUserCtrl = new ProductUserController(productUserService);
    const productUserRouter = new ProductInventaryRouter(productUserCtrl);

    // 5. Configuración de Redis y Worker
    const redisClient = new RedisClient(this.redisPort, this.redisHost);
    const redisConsumer = new RedisConsumer(redisClient);
    const redisHandler = new RedisHandler(locationService);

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

    // Cierre ordenado (Graceful Shutdown)
    const shutdown = () => {
      Logger.info("[App] Deteniendo servicio...");
      this.inventoryWorker.stopWorkerInventary();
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