import type{ Category } from "@prisma/client";
import type { LocationStorage } from "@prisma/client";
import type { Request } from "express";

//creamos las interfaces de categorias
type CategoryInterfaz = Omit<Category, "id">;
type LocationStorageInterfaz = Omit<LocationStorage, "id" | "status">;


interface TokenPayload {
    id_user: string;
    username_user: string;
    email_user: string;
    suscription_type: string;
    iat?: number; // generado por JWT
    exp?: number; // generado por JWT
}

//creamos una interfaz que ereda de la interfaz de NODE para ingresar nuestro propio payload del token
interface AuthRequest< P = {}, ResBody = any, ReqBody = any, ReqQuery = {} > extends Request<P, ResBody, ReqBody, ReqQuery> { user?: TokenPayload; }
//exportamos los interfaces
export type{
    Category,
    CategoryInterfaz,
    LocationStorageInterfaz,
    LocationStorage,
    TokenPayload,
    AuthRequest
}