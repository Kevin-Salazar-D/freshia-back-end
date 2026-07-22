import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import setupSwagger from "./config/swaggerConfig.js";
import prismaDB from "./lib/prismaGlobal.js";

//importamos nuestros clases DE AUTENTICACION
import { AuthController } from "./src/controllers/auth.controllers.js";
import { AuthRepository } from "./src/repositories/auth.repository.js";
import { AuthService } from "./src/services/auth.services.js";
import { AuthRouter } from "./src/routes/auth.routes.js";

import { UserRepository } from "./src/repositories/user.repository.js";
import { UserController } from "./src/controllers/user.controllers.js";
import { UserService } from "./src/services/user.services.js";
import { UserRouter } from "./src/routes/user.routes.js";

//leemos las variables de entorno
const app = express();
const PORT = process.env.PORT || 4001;

//Usamos los middelweres
app.use(morgan("dev")); 
app.use(cors());        
app.use(express.json());

//INYECCION DE DEPENDENCIAS DE AUTH
const authRepository = new AuthRepository(prismaDB);
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);
const authRouter = new AuthRouter(authController);

//INYECCION DE DEPENDENCIAS DE USER
const userRepository = new UserRepository(prismaDB);
const userService = new UserService(userRepository);
const userController = new UserController(userService);
const userRoute = new UserRouter(userController);

app.use("/freshia/auth", authRouter.getRouter());
app.use("/freshia/users", userRoute.getRouter());


setupSwagger(app);
//levantamos servidor
app.listen(PORT, ()=>{
    console.log(` Servicio AUTH de Freshia arrancando en http://localhost:${PORT}`); 
})
