import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "./config/swaggerConfig.js";
import prismaDB from "./lib/prismaGlobal.js";

//importamos nuestros clases
import { AuthController } from "./src/controllers/auth.controllers.js";
import { AuthRepository } from "./src/repositories/user.respository.js";
import { AuthService } from "./src/services/auth.services.js";
import { AuthRouter } from "./src/routes/auth.routes.js";

//leemos las variables de entorno
const app = express();
const PORT = process.env.PORT || 4001;

//Usamos los middelweres
app.use(morgan("dev")); 
app.use(cors());        
app.use(express.json());

//INYECCION DE DEPENDENCIAS
const authRepository = new AuthRepository(prismaDB);
const authService = new AuthService(authRepository)
const authController = new AuthController(authService);
const authRouter = new AuthRouter(authController);

app.use("/freshia/auth", authRouter.getRouter());

setupSwagger(app);
//levantamos servidor
app.listen(PORT, ()=>{
    console.log(` Servicio AUTH de Freshia arrancando en http://localhost:${PORT}`); 
})
