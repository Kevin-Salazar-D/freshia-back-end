import { Router } from "express";
import type CategoryController from "../controllers/category.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.inventory.middlewer.js"; 

class CategoryRouter {
  private categoryController: CategoryController;
  private router: Router;

  constructor(categoryController: CategoryController) {
    this.categoryController = categoryController;
    this.router = Router();

    this.initializeRoutes(); 
  }

  public initializeRoutes(): void {
    //inyectamos el Token para proteger las rutass
    this.router.use(verifyTokenAuthorization);
    // Crear categoría
    this.router.post(
      "/",
      this.categoryController.createCategory
    );

    // Obtener todas las categorías
    this.router.get(
      "/",
      this.categoryController.getCategories
    );

    // Actualizar categoría
    this.router.put(
      "/",
      this.categoryController.updateCategory
    );

    // Eliminar categoría
    this.router.delete(
      "/:id",
      this.categoryController.deleteCategory
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}

export {
  CategoryRouter
};