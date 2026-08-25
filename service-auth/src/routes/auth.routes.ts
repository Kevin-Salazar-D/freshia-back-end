import { Router } from "express";
import type { AuthController } from "../controllers/auth.controllers.js";
import { verifyTokenAuthorization } from "../middlewares/auth.middleware.js";

class AuthRouter{

    //declaracion deñ atributo controlador router
    private authController: AuthController
    private router: Router

    //constructor
    constructor(authController: AuthController){
        this.authController = authController
        this.router = Router();
        this.initializedRoutes();
    }

    //metodos
    public initializedRoutes(): void{
        //POST
        this.router.post("/register", this.authController.registerUser);
        this.router.post("/login", this.authController.login)
        this.router.post("/check-availability", this.authController.dataUnique);
        //GET
        this.router.get(
            "/me",
            verifyTokenAuthorization,
            this.authController.getProfileUser
        )
    }

    //METODOS ACCESSORES
    public getRouter():Router{
        return this.router
    }
}

export{
    AuthRouter
}
