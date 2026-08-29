import { Router } from "express";
import type LocationStorageController from "../controllers/locationStorage.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.inventory.middlewer.js";
// Importamos tu middleware de autenticación

class LocationStorageRouter {
  private locationStorageController: LocationStorageController;
  private router: Router;

  constructor(locationStorageController: LocationStorageController) {
    this.locationStorageController = locationStorageController;
    this.router = Router();

    this.initializeRoutes(); 
  }

  public initializeRoutes(): void {
    this.router.use(verifyTokenAuthorization);
    this.router.post(
      "/",
      this.locationStorageController.createLocationStorage
    );

    this.router.get(
      "/",
      this.locationStorageController.getLocationStorage
    );

    this.router.put(
      "/",
      this.locationStorageController.updateLocationStorage
    );

    this.router.delete(
      "/:id",
      this.locationStorageController.deleteLocationStorage
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}

export {
  LocationStorageRouter
};