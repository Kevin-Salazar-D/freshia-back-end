import { Router } from "express";
import type { UserController } from "../controllers/user.controllers.js";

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
    this.router.patch("/update", this.userController.updateAccount);
    this.router.patch("/delete/:id", this.userController.deleteUser);
  }

  public getRouter(): Router {
    return this.router;
  }
}

export { UserRouter };