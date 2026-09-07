import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "./config/swaggerConfig.js";
import prismaDB from "./lib/prismaGlobal.js";

// Importaciones de Categoría
import CategoryController from "./src/controllers/category.controllers.js";
import CategoryRepository from "./src/repository/category.repository.js";
import CategoryService from "./src/services/category.services.js";
import { CategoryRouter } from "./src/routes/category.routes.js";

// Importaciones de Ubicaciones
import LocationStorageController from "./src/controllers/locationStorage.controllers.js";
import LocationStorageService from "./src/services/locationStorage.services.js";
import LocationStorageRepository from "./src/repository/locationStorage.repository.js";
import { LocationStorageRouter } from "./src/routes/locationStorage.routes.js";

// Importaciones de Productos
import InventoryProductController from "./src/controllers/inventoryProduct.controllers.js";
import InventoryProductRepository from "./src/repository/inventoryProduct.repository.js";
import InventoryProductService from "./src/services/inventoryProduct.services.js";
import { InventoryProductRouter } from "./src/routes/inventoryProduct.routes.js";

//Importaciones de los productos de usuarops
import ProductUserRepository from "./src/repository/productUser.repository.js";
import ProductUserController from "./src/controllers/productUser.controllers.js";
import ProductUserService from "./src/services/productUser.services.js";
import { ProductInventaryRouter } from "./src/routes/productUser.routes.js";

// Inicialización de la aplicación
const app = express();
const PORT = process.env.PORT || 4001;

// Middlewares base
app.use(morgan("dev")); 
app.use(cors());        
app.use(express.json());

// INYECCIÓN DE DEPENDENCIAS DE INVENTARIO (CATEGORÍAS)
const categoryRepository = new CategoryRepository(prismaDB);
const categoryService = new CategoryService(categoryRepository);
const categoryController = new CategoryController(categoryService);
const categoryRouter = new CategoryRouter(categoryController);

// INYECCIÓN DE DEPENDENCIAS DE INVENTARIO (UBICACIONES)
const locationRepository = new LocationStorageRepository(prismaDB);
const locationService = new LocationStorageService(locationRepository);
const locationController = new LocationStorageController(locationService);
const locationRouter = new LocationStorageRouter(locationController);

// INYECCIÓN DE DEPENDENCIAS DE INVENTARIO (PRODUCTOS)
const inventoryRepository = new InventoryProductRepository(prismaDB);
const inventoryService = new InventoryProductService(inventoryRepository);
const inventoryController = new InventoryProductController(inventoryService);
const inventoryRouter = new InventoryProductRouter(inventoryController);

//INYECCION DE DEPENDECIAS DE INVENTARIO (PARA USUARIOS)
const productUserRepository = new ProductUserRepository(prismaDB);
const productUserService = new ProductUserService(productUserRepository);
const productUserController = new ProductUserController(productUserService);
const productInventaryRouter = new ProductInventaryRouter(productUserController);

// Montaje de Rutas
app.use("/freshia/inventory/category", categoryRouter.getRouter());
app.use("/freshia/inventory/location-storage", locationRouter.getRouter());
app.use("/freshia/inventory/inventory-product", inventoryRouter.getRouter());
app.use("/freshia/inventory/product-user", productInventaryRouter.getRouter());


// Documentación Swagger
setupSwagger(app);

// Levantamos servidor
app.listen(PORT, () => {
    console.log(` Servicio de INVENTARIO de Freshia arrancando en http://localhost:${PORT}`); 
});