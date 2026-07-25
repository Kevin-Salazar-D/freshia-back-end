import jwt from "jsonwebtoken";
import type { SesionUser } from "../interfaces/auth.types.js";
import { HttpError } from "./http.error.js";

// La librería jsonwebtoken permite de una forma más sencilla generar un token para autorización desde el servidor
const generateTokenSesion = (sesionUser: SesionUser): string => {

    //validamos el token de auteriizacion
    const code_secret = process.env.JWT_SECRET;
    if(!code_secret){
        throw new HttpError(500, "Error interno del servidor: Falta configuración de seguridad");
    }
    
    // Creamos un payload para saber lo que le pasamos a la función
    const payload = {
        id_user: sesionUser.id,
        username_user: sesionUser.username,
        email_user: sesionUser.email,
        suscription_type: sesionUser.suscriptionType 
    };

    // generamos  el token con el payload, la llave secreta y el tiempo de expiración
    return jwt.sign(
        payload,
        process.env.JWT_SECRET as string,
        { expiresIn: '30d' }
    );
}

export{
    generateTokenSesion
}