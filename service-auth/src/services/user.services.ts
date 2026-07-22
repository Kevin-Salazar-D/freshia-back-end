import { UserRepository } from "../repositories/user.repository.js";
import type { UpdateUser } from "../interfaces/auth.types.js"; 
import { HttpError } from "../utils/http.error.js";
import bcrypt from "bcrypt";

class UserService {
  
  private repositoryDB: UserRepository;

  constructor(userRepository: UserRepository){
    this.repositoryDB = userRepository;
  }

  public async updateUser(id: string, data: UpdateUser) {

    // Verificamos que el email y el username no estén ocupados
    const existsUsernameEmail = await this.repositoryDB.isDataTakenByAnotherUser(id, data.email, data.username);

    if (existsUsernameEmail) {
      throw new HttpError(409, "Email o username ya están registrados. Ingrese otro");
    }

    // Si mandaron un password nuevo, lo encriptamos antes de guardar
    if (data.password) {
      const saltHash = await bcrypt.genSalt(10);
      data.password = await bcrypt.hash(data.password, saltHash);
    }

    // Actualizamos los datos del usuario
    const updatedUser = await this.repositoryDB.updateUser(id, data);

    return updatedUser;
  }
}

export { UserService };