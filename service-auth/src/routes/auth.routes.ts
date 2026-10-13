import { Router } from "express";
import type { AuthController } from "../controllers/auth.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.middleware.js";

class AuthRouter {
  private authController: AuthController;
  private router: Router;

  constructor(authController: AuthController) {
    this.authController = authController;
    this.router = Router();
    this.initializedRoutes();
  }

  public initializedRoutes(): void {
    // POST
    this.router.post("/register", this.authController.registerUser);
    this.router.post("/login", this.authController.login);
    this.router.post("/google", this.authController.loginWithGoogle); // <-- Endpoint para Google OAuth
    this.router.post("/check-availability", this.authController.dataUnique);

    // GET
    this.router.get(
      "/me",
      verifyTokenAuthorization,
      this.authController.getProfileUser
    );
  }

  // MÉTODOS ACCESORES
  public getRouter(): Router {
    return this.router;
  }
}

export { AuthRouter };