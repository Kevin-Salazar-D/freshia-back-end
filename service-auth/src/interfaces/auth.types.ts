//INTERFAZ DESDE PRISMA
import type { User } from "@prisma/client";
import jwt from "jsonwebtoken";
import type { Request } from "express";
// TIPADO PARA EL REQUEST DE LAS PETICIONES DEL SERVIDOR 

// Interfaz principal de la entidad Usuario

/**
 * interface User {
    id: string;
    username: string;
    first_name: string;       
    last_name: string;
    email: string;
    password: string;       
    suscription_type?: string;
    expo_push_token?: string;
    is_active?: boolean;    
}
    ESTO ESTA BIEN PERO CUANDO USAS PRISMA HAY CONFUNCION CON LOS CAMPOS DE LA DB Y EL DE LA INTERFAZZZ  
    PARA ARREGLARLO MEJOR IMPORTA LA NTERFAZ DE USER QUE YA PRISMA PREVISAMENTE LO HIZO

    NOTAAA SUFRIIIIII MUCHO PQ NO SABIA EL ERROR :(( Y ERA MUY FACIL * 
 */



// Se usa un Omit  para reutilizar la estructura
type CreateAccount = Omit<User, 'id' | 'suscriptionType' | 'expoPushToken' | 'isActive' | 'createdAt' | 'updatedAt' | 'phoneNumber'> & {
  phoneNumber?: string | null; // <-- Ahora sí es 100% opcional
};


//Loguear  al usuario
type LoginUser = Pick<User,  'email' | 'password' | 'username'>

//actualizar datos del usuario para que puedan ser opcinales usamos partial
type UpdateUser = Partial<Omit<User, 'id' |  'password' | 'suscriptionType' | 'expoPushToken' | 'isActive'>>;

//borrado inteligente con status
type DeleteUser = Pick<User, 'isActive'>;

//Interfaz para firmar el token JWT
type SesionUser = Pick<User,  'id' | 'username' | 'email' | 'suscriptionType'>;

//Interfaz para checar la sesion del usuario
type CheckSesion = Omit<User,  'password' | 'expoPushToken' | 'isActive'| 'createdAt' | 'updatedAt'>;

//interfa para validar los 3 campos unicos, telefono, email y username
type DataUnique = Partial<Pick<User, "username" | "email" | "phoneNumber">>;

//interfaz para agregar el tokem de expo al usuario
type UserExpoToken = Pick<User, "id" | "expoPushToken" | "firstName">;

interface TokenPayload {
    id_user: string;
    username_user: string;
    email_user: string;
    suscription_type: string;
    iat?: number; // generado por JWT
    exp?: number; // generado por JWT
}

//creamos una interfaz que ereda de la interfaz de NODE para ingresar nuestro propio payload del token
interface AuthRequest extends Request{
    user?: TokenPayload;
}
//exportamos las interfaces
export type { 
    User, 
    CreateAccount, 
    LoginUser, 
    UpdateUser, 
    DeleteUser, 
    SesionUser,
    CheckSesion,
    UserExpoToken,
    AuthRequest,
    TokenPayload,
    DataUnique
};



