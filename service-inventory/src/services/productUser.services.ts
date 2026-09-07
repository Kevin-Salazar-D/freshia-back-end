// SERVICIO: LOGICA DE NEGOCIO PARA PRODUCT USER
import type ProductUserRepository from "../repository/productUser.repository.js";
import type { 
  ProductUserInterfaz, 
  ProductUser, 
  UpdateProductUserData, 
  ProductUserAllDetails, 
  ProductDetails 
} from "../interfaces/inventory.interfaces.js";
import { HttpError } from "../utils/http.error.js";

class ProductUserService {
  private productUserRepository: ProductUserRepository;

  constructor(productUserRepository: ProductUserRepository) {
    this.productUserRepository = productUserRepository;
  }

  public createProductUser = async (data: ProductUserInterfaz | ProductUserInterfaz[]): Promise<ProductUser[]> => {
    //  si llega un solo objeto lo convertimos a arreglo
    const productsArray = Array.isArray(data) ? data : [data];
    if (productsArray.length === 0) throw new HttpError(400, "El arreglo de productos no puede estar vacío");

    // Validaciones de negocio por cada producto
    for (const item of productsArray) {
      if (!item.userId || !item.inventoryProductId || !item.locationStorageId){
         throw new HttpError(400, "Todos los productos deben incluir usuario, producto base y locación");
      } 
      if (item.quantity <= 0){
         throw new HttpError(400, "La cantidad para el producto debe ser mayor a 0");
      }   
      if (!item.expirationDate){
         throw new HttpError(400, "Es obligatorio definir una fecha de caducidad");
      }
    }

    return await this.productUserRepository.createProductUser(productsArray);
  };

  // Obtener todo el inventario detallado del usuario
  public getInventoryAllUser = async (userId: string): Promise<ProductUserAllDetails[]> => {
    if (!userId) throw new HttpError(400, "El ID del usuario es requerido");
    return await this.productUserRepository.getInventoryAllUser(userId);
  };

  // Obtener la lista limpia y ligera para la app móvil
  public getInventoryCleanUser = async (userId: string): Promise<ProductDetails[]> => {
    if (!userId) throw new HttpError(400, "El ID del usuario es requerido");
    return await this.productUserRepository.getInventoryCleanUser(userId);
  };

  // Obtener el detalle de un solo producto asegurando pertenencia
  public getProductUserById = async (id: string, userId: string): Promise<ProductDetails> => {
    if (!id || !userId) throw new HttpError(400, "El ID del producto y del usuario son requeridos");
    
    const product = await this.productUserRepository.getProductUserById(id, userId);
    if (!product) throw new HttpError(404, "Producto no encontrado o no tienes permisos para acceder a él");
    
    return product;
  };

  // Filtrar inventario por categoría
  public getInventoryByCategory = async (userId: string, categoryId: string): Promise<ProductDetails[]> => {
    if (!userId || !categoryId) throw new HttpError(400, "El ID de usuario y de categoría son obligatorios");
    return await this.productUserRepository.getInventoryByCategoryUser(userId, categoryId);
  };

  // Filtrar inventario por locación
  public getInventoryByLocation = async (userId: string, locationId: string): Promise<ProductDetails[]> => {
    if (!userId || !locationId) throw new HttpError(400, "El ID de usuario y de locación son obligatorios");
    return await this.productUserRepository.getInventoryByLocationUser(userId, locationId);
  };

  // Actualizar un producto existente
  public updateProductUserData = async (id: string, userId: string, data: UpdateProductUserData): Promise<ProductUser> => {
    if (!id || !userId) throw new HttpError(400, "Identificadores inválidos para la actualización");

    const existingProduct = await this.productUserRepository.getProductUserById(id, userId);
    if (!existingProduct) throw new HttpError(404, "El producto no existe o no tienes autorización para modificarlo");

    if (data.quantity !== undefined && data.quantity <= 0) throw new HttpError(400, "La cantidad debe ser mayor a 0");

    return await this.productUserRepository.updateProductUserData(id, data);
  };

  // Borrar un producto de la despensa
  public deleteProductUser = async (id: string, userId: string): Promise<boolean> => {
    if (!id || !userId) throw new HttpError(400, "Identificadores requeridos para la eliminación");
    const isDeleted = await this.productUserRepository.deleteProductUser(id, userId);
    if (!isDeleted) throw new HttpError(404, "El producto no existe o no tienes autorización para eliminarlo");
    return true;
  };
}

export default ProductUserService