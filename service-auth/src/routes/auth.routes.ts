import { Router } from "express";
import type { AuthController } from "../controllers/auth.controllers.js";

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
        this.router.post("/CreateAccount", this.authController.registerUser);
        this.router.post("/login", this.authController.login)
    }

    //METODOS ACCESSORES
    public getRouter():Router{
        return this.router
    }
}

export{
    AuthRouter
}
