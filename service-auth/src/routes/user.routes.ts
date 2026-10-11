import { Router } from "express";
import type { UserController } from "../controllers/user.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.middleware.js";
class UserRouter {
  
  private userController: UserController;
  private router: Router;

  constructor(userController: UserController) {
    this.userController = userController;
    this.router = Router();
    this.initializedRoutes();
  }

  public initializedRoutes(): void {
    // PATCH /api/users/update
    //usamos el miiddelwere
  
    this.router.patch(
      "/update",
      verifyTokenAuthorization,
      this.userController.updateAccount);
    
    
    this.router.patch(
      "/delete", 
      verifyTokenAuthorization,
      this.userController.deleteUser);

     this.router.patch(
      "/expo-token", 
      verifyTokenAuthorization,
      this.userController.addExpoToken);
  }
  
  

  public getRouter(): Router {
    return this.router;
  }
}

export { UserRouter };