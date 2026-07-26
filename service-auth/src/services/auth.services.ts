import { AuthRepository } from "../repositories/auth.repository.js";
import type { CreateAccount, LoginUser, CheckSesion } from "../interfaces/auth.types.js";
import { verifyUser } from "../utils/auth.verify.js";
import { HttpError } from "../utils/http.error.js";
import { generateTokenSesion } from "../utils/auth.generateToken.js";
import bcrypt from "bcrypt";


class AuthService {
    
  //declaracion del atributo del repositorio
  private repositoryDB: AuthRepository;

  //constructor para inyectar la dependencia
  constructor(authRepository: AuthRepository){
    this.repositoryDB = authRepository;
  }

  public async registerUser(data: CreateAccount) {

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

    //formateamos el objeto de token
    const dataToken = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        suscriptionType: newUser.suscriptionType 
    };

    const token = generateTokenSesion(dataToken);

    return {
      newUser,
      token
    }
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

    //formateamos el objeto para que lo pueda leer la funcion del token
   const dataToken = {
        id: user.id,
        username: user.username,
        email: user.email,
        suscriptionType: user.suscriptionType 
    };

    //crear el token de autorizacion
    const token = generateTokenSesion(dataToken)

    return {
      user,
      token
    };
  }

  //hacer el metodo de la funciion obtener datos de perfil
  public async getProfileUser(id: string): Promise<CheckSesion> {
    
    // Validamos si llegó el ID
    if (!id) {
       throw new HttpError(400, "Se requiere un ID de usuario válido");
    }

    // Usamos el repositorio para traer los datos del usuario
    const getDataUser = await this.repositoryDB.getProfileUser(id);

    // Si el usuario fue eliminado de la BD pero su token seguía vivo, lanzamos 404
    if (!getDataUser) {
        throw new HttpError(404, "Usuario no encontrado en el sistema");
    }

    return getDataUser;
  }

}

export{ AuthService }