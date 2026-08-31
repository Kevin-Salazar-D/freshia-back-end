import { Router } from "express";
import type InventoryProductController from "../controllers/inventoryProduct.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.inventory.middlewer.js";

class InventoryProductRouter {
  private inventaryController: InventoryProductController;
  private router: Router;

  constructor(inventaryController: InventoryProductController) {
    this.inventaryController = inventaryController;
    this.router = Router();

    this.initializeRoutes(); 
  }

  public initializeRoutes(): void {
    // Middleware
    this.router.use(verifyTokenAuthorization);

    // crear producto
    this.router.post(
      "/",
      this.inventaryController.createProduct
    );
    //traer todos los productos
    this.router.get(
      "/",
      this.inventaryController.getProducts
    );

    //actualizar un producto
    this.router.put(
      "/:id",
      this.inventaryController.updateProduct
    );
    //borrar un producto de forma LOGICA
    this.router.delete(
      "/:id",
      this.inventaryController.deleteProduct
    );

    // buscar los productos por el nombre
    this.router.get(
      "/name/:name",
      this.inventaryController.getProductsName
    );
    //buscar los productos por categoria
    this.router.get(
      "/category/:categoryID/:name",
      this.inventaryController.getProductsCategory
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}

export {
  InventoryProductRouter
};