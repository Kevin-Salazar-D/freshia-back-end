import { AuthRepository } from "../repositories/auth.repository.js";
import type { CreateAccount, LoginUser } from "../interfaces/auth.types.js";
import { verifyUser } from "../utils/auth.verify.js";
import { HttpError } from "../utils/http.error.js";
import bcrypt from "bcrypt";


class AuthService {
    
  //declaracion del atributo del repositorio
  private repositoryDB: AuthRepository;

  //constructor para inyectar la dependencia
  constructor(authRepository: AuthRepository){
    this.repositoryDB = authRepository;
  }

  public async registerUser(data: CreateAccount) {

    console.log("Este es el servicio",data)
    //valdamos que no exista el usuario
    const userExist:boolean = await this.repositoryDB.isEmailOrUsernameTaken(data.email, data.username);

    //si existe lo validamos
    if (userExist)
      throw new HttpError(409, "Usuario ya registrado. Ingrese otro");

    const saltHash: string = await bcrypt.genSalt(10);
    const passHash: string = await bcrypt.hash(data.password, saltHash);
     
    //formateamos el objeto con la contraseña encriptada
    const dataToSave ={
        ...data,
        password: passHash
    }

    //creamos la cuenta
    const newUser = await this.repositoryDB.createAccount(dataToSave)
    return newUser;
  }

  public async login(data: LoginUser) {
    // Verificamos si el usuario existe
    const user = await this.repositoryDB.checkUserExists(data.email, data.username);

    //validamos si se encontro el usuario
    if (!user) throw new HttpError(404,"Error no se encontro la cuenta intente de nuevo");
    

    const accessUser = await verifyUser(user, data.email, data.password);

    if (!accessUser) {
      throw new HttpError(401, "Credenciales inválidas");
    }

    return user;
  }

}

export{ AuthService }