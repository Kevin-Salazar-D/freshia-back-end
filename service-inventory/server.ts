import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "./config/swaggerConfig.js";
import prismaDB from "./lib/prismaGlobal.js";

import CategoryController from "./src/controllers/category.controllers.js";
import CategoryRepository from "./src/repository/category.repository.js";
import CategoryService from "./src/services/category.services.js";
import { CategoryRouter } from "./src/routes/category.routes.js";

import LocationStorageController from "./src/controllers/locationStorage.controllers.js";
import LocationStorageService from "./src/services/locationStorage.services.js";
import LocationStorageRepository from "./src/repository/locationStorage.repository.js";
import { LocationStorageRouter } from "./src/routes/locationStorage.routes.js";

// Leemos las variables de entorno
const app = express();
const PORT = process.env.PORT || 4001;

// Usamos los middlewares
app.use(morgan("dev")); 
app.use(cors());        
app.use(express.json());

// INYECCIÓN DE DEPENDENCIAS DE INVENTARIO (CATEGORÍAS)
const categoryRepository = new CategoryRepository(prismaDB);
const categoryService = new CategoryService(categoryRepository);
const categoryController = new CategoryController(categoryService);
const categoryRouter = new CategoryRouter(categoryController);

// INYECCIÓN DE DEPENDENCIAS DE INVENTARIO (LOCACION STORAGE)
const locationRepository = new LocationStorageRepository(prismaDB);
const locationService = new LocationStorageService(locationRepository);
const locationController = new LocationStorageController(locationService);
const locationRouter = new LocationStorageRouter(locationController);

// Rutas
app.use("/freshia/inventory/category", categoryRouter.getRouter());
app.use("/freshia/inventory/location-storage", locationRouter.getRouter());


// Documentación
setupSwagger(app);

// Levantamos servidor
app.listen(PORT, () => {
    console.log(` Servicio de INVENTARIO de Freshia arrancando en http://localhost:${PORT}`); 
});