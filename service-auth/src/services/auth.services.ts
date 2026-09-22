import type{ AuthRepository } from "../repositories/auth.repository.js";
import type RedisPublisher from "../../infrastructure/redis/redis.publisher.js";
import type { CreateAccount, LoginUser, CheckSesion, DataUnique } from "../interfaces/auth.types.js";
import { verifyUser } from "../utils/auth.verify.js";
import { HttpError } from "../utils/http.error.js";
import { generateTokenSesion } from "../utils/auth.generateToken.js";
import bcrypt from "bcrypt";

class AuthService {
    
  // declaracion del atributo del repositorio
  private repositoryDB: AuthRepository;
  private redisPublisher: RedisPublisher

  // constructor para inyectar la dependencia
  constructor(authRepository: AuthRepository, redisPub: RedisPublisher){
    this.repositoryDB = authRepository;
    this.redisPublisher = redisPub;
  }

  public async registerUser(data: CreateAccount) {

    const isDuplicate = await this.dataUnique({ 
        email: data.email, 
        username: data.username, 
        phoneNumber: data.phoneNumber 
    });

    // Si existe algún dato repetido, detenemos el flujo y lanzamos el error
    if (isDuplicate) {
      throw new HttpError(409, "El usuario, correo o teléfono ya se encuentran registrados. Intente con otros.");
    }

    const saltHash: string = await bcrypt.genSalt(10);
    const passHash: string = await bcrypt.hash(data.password, saltHash);
     
    // formateamos el objeto con la contraseña encriptada
    const dataToSave = {
        ...data,
        password: passHash
    }

    // creamos la cuenta
    const newUser = await this.repositoryDB.createAccount(dataToSave)

    //pubicamos ya que se creo un usuario
    await this.redisPublisher.publishEvent(
        "freshia.events",
        "USER_CREATED",
        { id_user: newUser.id }
    );

    // formateamos el objeto de token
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

    // validamos si se encontro el usuario
    if (!user) throw new HttpError(404,"Error no se encontro la cuenta intente de nuevo");
    
    const accessUser = await verifyUser(user, data.email, data.password);

    if (!accessUser) {
      throw new HttpError(401, "Credenciales inválidas");
    }

    // formateamos el objeto para que lo pueda leer la funcion del token
    const dataToken = {
        id: user.id,
        username: user.username,
        email: user.email,
        suscriptionType: user.suscriptionType 
    };
  
    //quitamos el password
     const { password, ...userWithoutPassword } = user;
    // crear el token de autorizacion
    const token = generateTokenSesion(dataToken)

    return {
      userWithoutPassword,
      token
    };
  }

  // hacer el metodo de la funciion obtener datos de perfil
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

  // funcion para verifcar que los datos no sean duplicados
  public async dataUnique(data: DataUnique): Promise<boolean> {

    
    const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined)
    );
    
    // Verificamos si el objeto tiene al menos una propiedad con valor
    const hasData = Object.keys(cleanData).length > 0; 

    if (!hasData) {
        throw new HttpError(400, "Datos vacíos, intente de nuevo");
    }
    // usamos nuestro repositorio
    const verifyDataUnique = await this.repositoryDB.dataUnique(data);

    return verifyDataUnique;
  }
}

export { AuthService }