//INTERFAZ DESDE PRISMA
import type { User } from "@prisma/client";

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
type CreateAccount = Omit<User, 'id' | 'suscriptionType' | 'expoPushToken' | 'isActive' | 'createdAt' | 'updatedAt'>;


//Loguear  al usuario
type LoginUser = Pick<User,  'email' | 'password' | 'username'>

//actualizar datos del usuario para que puedan ser opcinales usamos partial
type UpdateUser = Partial<Omit<User, 'id' | 'suscriptionType' | 'expoPushToken' | 'isActive'>>;

//borrado inteligente con status
type DeleteUser = Omit<User, 'isActive'>;


//exportamos las interfaces
export type { 
    User, 
    CreateAccount, 
    LoginUser, 
    UpdateUser, 
    DeleteUser 
};

