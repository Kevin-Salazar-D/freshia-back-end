import { Router } from "express";
import type ProductUserController from "../controllers/productUser.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.inventory.middlewer.js";

class ProductuUserInventoryRoute {
  private productUser: ProductUserController;
  private router: Router;

  constructor(inventaryController: ProductUserController) {
    this.productUser = inventaryController;
    this.router = Router();

    this.initializeRoutes(); 
  }

  public initializeRoutes(): void {
    // Middleware de autenticación para todas las rutas del módulo
    this.router.use(verifyTokenAuthorization);

    // POST /freshia/inventory/product-user/ -> Crear uno o varios productos (cámara o manual)
    this.router.post("/", this.productUser.createProductUser);

    // PUT /freshia/inventory/product-user/:id -> Actualizar producto específico
    this.router.put("/:id", this.productUser.updateProductUser);

    // DELETE /freshia/inventory/product-user/:id -> Eliminar producto específico
    this.router.delete("/:id", this.productUser.deleteProductUser);

    // GET /freshia/inventory/product-user -> Inventario ligero/optimizado para la app móvil
    this.router.get("/", this.productUser.getInventoryCleanUser);

    // GET /freshia/inventory/product-user/all -> Inventario detallado con todas las relaciones
    this.router.get("/all", this.productUser.getInventoryAllUser);

    // GET /freshia/inventory/product-user/:categoryId -> Filtrar despensa por categoría
    this.router.get("/category/:categoryId", this.productUser.getInventoryByCategory);

    // GET /freshia/inventory/product-user/:locationId -> Filtrar despensa por ubicación física
    this.router.get("/location/:locationId", this.productUser.getInventoryByLocation);

    // GET /freshia/inventory/product-user/:id -> Detalle de un producto individual
    this.router.get("/:id", this.productUser.getProductUserById);
  }

  public getRouter(): Router {
    return this.router;
  }
}

export {
  ProductuUserInventoryRoute
};