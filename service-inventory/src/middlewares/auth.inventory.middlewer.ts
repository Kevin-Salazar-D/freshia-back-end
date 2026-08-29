import jwt from "jsonwebtoken";
import type{ Response, NextFunction } from "express";
//importamos nuestra interfaz del request
import type{ AuthRequest, TokenPayload } from "../interfaces/inventory.interfaces.js";
import { HttpError } from "../utils/http.error.js";

//creamos middlewere
const verifyTokenAuthorization = (req: AuthRequest, res: Response, next: NextFunction)=>{
    try{
        //obtenemos los header de autorizacion
        const authHeader = req.headers.authorization;
        const secret = process.env.JWT_SECRET;

         //validamos la variable de entorno
         if(!secret)
            throw new HttpError(500, "Error interno del servidor, configuracion de seguridad.");
        

        //validamos que si este bien el bearer
        if (!authHeader || !authHeader.startsWith("Bearer")) 
            throw new HttpError(401, "Formato de token inválido. Se espera un Bearer Token.");
    
        //obtenemos el header
        const [scheme, token] = authHeader.split(" ");

       
        //si no hay token
        if(!token)
            throw new HttpError(401, "Error denagado, No se proporcionó un token de autorización.");
        
        //validamos que el token este activo
        const decodedPayload = jwt.verify(token, secret) as TokenPayload;

        //si todo esta bien lo guardamos
        req.user = decodedPayload;
       next();

    }catch(error: unknown){
        
        //vañidamos el error
        if(error instanceof HttpError){
            res.status(error.statusCode).json(error.formatErrorJson());
            return;
        }

        res.status(401).json({
            success: false,
            message: "Token inválido o expirado. Vuelve a iniciar sesión.",
        });
    }
}

export {verifyTokenAuthorization}