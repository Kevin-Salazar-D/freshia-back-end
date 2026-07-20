
import bcrypt from "bcrypt"
import type{ User } from "../interfaces/auth.types.js";


const verifyUser = async ( dataUser: User, email: string, passwordPlana: string ): Promise<boolean> => {
 
    //verificamos el email
  const isEmailValid = email === dataUser.email;

  if (!isEmailValid) {
    return false;
  }

  //si la contraseña encriptadada corresponde con la contraseña real
  const isPasswordValid = await bcrypt.compare(
    passwordPlana,
    dataUser.password,
  );

  //retornamoms el resultado
  return isPasswordValid;
};

export{
    verifyUser
}