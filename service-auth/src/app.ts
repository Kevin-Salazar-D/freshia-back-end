import "dotenv/config";
import express, { type Express } from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "../config/swaggerConfig.js";
import prismaDB from "../lib/prismaGlobal.js";
import Logger from "../config/logs.js";

// Redis importación
import RedisClient from "../infrastructure/redis/redis.client.js";
import RedisPublisher from "../infrastructure/redis/redis.publisher.js";

// Clases de Autenticación
import { AuthController } from "./controllers/auth.controllers.js";
import { AuthRepository } from "./repositories/auth.repository.js";
import { AuthService } from "./services/auth.services.js";
import { AuthRouter } from "./routes/auth.routes.js";

// Clases de Usuarios
import { UserRepository } from "./repositories/user.repository.js";
import { UserController } from "./controllers/user.controllers.js";
import { UserService } from "./services/user.services.js";
import { UserRouter } from "./routes/user.routes.js";

class App {
  private app: Express;
  private portAuth: number;
  private redisHost: string;
  private redisPort: number;
  private redisClient!: RedisClient; // Accesible para el shutdown

  constructor(portAuth: number, redisHost: string, redisPort: number) {
    this.app = express();
    this.portAuth = portAuth;
    this.redisHost = redisHost;
    this.redisPort = redisPort;

    this.initializeMiddlewares();
    this.initializeModulesAndRoutes();
    this.initializeSwagger();
  }

  private initializeMiddlewares(): void {
    this.app.use(morgan("dev"));
    this.app.use(cors());
    this.app.use(express.json());
  }

  private initializeModulesAndRoutes(): void {
    // 1. Infraestructura Redis (guardamos la referencia en this.redisClient)
    this.redisClient = new RedisClient(this.redisPort, this.redisHost);
    const redisPublish = new RedisPublisher(this.redisClient);

    // 2. Módulo de Autenticación
    const authRepository = new AuthRepository(prismaDB);
    const authService = new AuthService(authRepository, redisPublish);
    const authController = new AuthController(authService);
    const authRouter = new AuthRouter(authController);

    // 3. Módulo de Usuarios
    const userRepository = new UserRepository(prismaDB);
    const userService = new UserService(userRepository);
    const userController = new UserController(userService);
    const userRoute = new UserRouter(userController);

    // 4. Montaje de rutas
    this.app.use("/freshia/auth", authRouter.getRouter());
    this.app.use("/freshia/users", userRoute.getRouter());
  }

  private initializeSwagger(): void {
    setupSwagger(this.app);
  }

  public async start(): Promise<void> {
    const server = this.app.listen(this.portAuth, () => {
      Logger.info(
        `[HTTP] Servicio de Autenticación corriendo en http://localhost:${this.portAuth}`
      );
    });

    // Cierre ordenado (Graceful Shutdown)
    const shutdown = async () => {
      Logger.info("[App] Deteniendo servicio de autenticación...");

      // Cerramos conexión a Redis limpiamente
      if (this.redisClient) {
        await this.redisClient.disconnect();
      }

      // Cerramos el servidor HTTP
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