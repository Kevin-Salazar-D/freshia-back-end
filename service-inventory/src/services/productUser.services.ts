// SERVICIO: LOGICA DE NEGOCIO PARA PRODUCT USER
import type ProductUserRepository from "../repository/productUser.repository.js";
import type LocationStorageRepository from "../repository/locationStorage.repository.js";
import type InventoryProductRepository from "../repository/inventoryProduct.repository.js";
import calculateExpirationDate from "../utils/calculateExpirationDate.utils.js";
import { getTodayUtcMs, DAY_MS } from "../utils/inventory.date.js";
import type { 
  CreateProductUser, 
  ProductUserInterfaz, 
  ProductUser, 
  UpdateProductUserData, 
  ProductUserAllDetails, 
  ProductDetails,
  ExpirationProductsUser
} from "../interfaces/inventory.interfaces.js";
import { HttpError } from "../utils/http.error.js";

class ProductUserService {
  private productUserRepository: ProductUserRepository;
  private locationStorageRepository: LocationStorageRepository;
  private inventoryProductRepository: InventoryProductRepository;

  constructor(
    productUserRepository: ProductUserRepository, 
    locationStorageRepository: LocationStorageRepository, 
    inventoryProductRepository: InventoryProductRepository
  ) {
    this.productUserRepository = productUserRepository;
    this.locationStorageRepository = locationStorageRepository;
    this.inventoryProductRepository = inventoryProductRepository;
  }

  public createProductUser = async (data: CreateProductUser | CreateProductUser[]): Promise<ProductUser[]> => {
    // Si llega un solo objeto lo convertimos a arreglo
    const productsArray = Array.isArray(data) ? data : [data];
    if (productsArray.length === 0) throw new HttpError(400, "El arreglo de productos no puede estar vacío");

    // Validaciones de negocio por cada producto
    for (const item of productsArray) {
      if (!item.userId || !item.inventoryProductId || !item.locationStorageId) {
        throw new HttpError(400, "Todos los productos deben incluir usuario, producto base y locación");
      } 
      if (item.quantity <= 0) {
        throw new HttpError(400, "La cantidad para el producto debe ser mayor a 0");
      }
      if (item.daysElapsed === undefined || item.daysElapsed < 0) {
        throw new HttpError(400, "Los días transcurridos deben ser un número mayor o igual a 0");
      }
    }

    const userId = productsArray[0]?.userId;
    if (!userId) throw new HttpError(400, "El id del usuario no fue encontrado");

    // Extraemos IDs únicos sin duplicados
    const locationIds = [...new Set(productsArray.map((item) => item.locationStorageId))];
    const productIds = [...new Set(productsArray.map((item) => item.inventoryProductId))];

    // Consultamos productos y locaciones en paralelo
    const [locations, catalogProducts] = await Promise.all([
      this.locationStorageRepository.getLocationsByIdsAndUser(userId, locationIds),
      this.inventoryProductRepository.getProductsByIdsExpiration(productIds)
    ]);

    // Mapeamos para búsquedas O(1)
    const locationsMaps = new Map(locations.map((loc) => [loc.id, loc]));
    const inventoryMaps = new Map(catalogProducts.map((product) => [product.id, product]));

    const createProductFormat: ProductUserInterfaz[] = productsArray.map((productItem) => {
      const location = locationsMaps.get(productItem.locationStorageId);
      const productInventory = inventoryMaps.get(productItem.inventoryProductId);

      if (!location) throw new HttpError(404, `La ubicación (${productItem.locationStorageId}) no se encontró`);
      if (!productInventory) throw new HttpError(404, `El producto (${productItem.inventoryProductId}) no se encontró en el catálogo`);

      // Días base según el tipo de almacenamiento
      const daysExpiration = (location.isRefrigerated && productInventory.refrigeratedExpirationDays !== null)
        ? productInventory.refrigeratedExpirationDays
        : productInventory.defaultExpirationDays;

      const daysLeft = daysExpiration - productItem.daysElapsed;

      // Calculamos la fecha de expiración normalizada en UTC
      const expirationDate = calculateExpirationDate(daysLeft);

      return {
        userId: productItem.userId,
        inventoryProductId: productItem.inventoryProductId,
        locationStorageId: productItem.locationStorageId,
        quantity: productItem.quantity,
        expirationDate: expirationDate
      };
    });

    // Guardamos en BD el arreglo con las fechas calculadas
    return await this.productUserRepository.createProductUser(createProductFormat);
  };

  public getInventoryAllUser = async (userId: string): Promise<ProductUserAllDetails[]> => {
    if (!userId) throw new HttpError(400, "El ID del usuario es requerido");
    return await this.productUserRepository.getInventoryAllUser(userId);
  };

  public getInventoryCleanUser = async (userId: string): Promise<ProductDetails[]> => {
    if (!userId) throw new HttpError(400, "El ID del usuario es requerido");
    return await this.productUserRepository.getInventoryCleanUser(userId);
  };

  public getProductUserById = async (id: string, userId: string): Promise<ProductDetails> => {
    if (!id || !userId) throw new HttpError(400, "El ID del producto y del usuario son requeridos");
    
    const product = await this.productUserRepository.getProductUserById(id, userId);
    if (!product) throw new HttpError(404, "Producto no encontrado o no tienes permisos para acceder a él");
    
    return product;
  };

  public getInventoryByCategory = async (userId: string, categoryId: string): Promise<ProductDetails[]> => {
    if (!userId || !categoryId) throw new HttpError(400, "El ID de usuario y de categoría son obligatorios");
    return await this.productUserRepository.getInventoryByCategoryUser(userId, categoryId);
  };

  public getInventoryByLocation = async (userId: string, locationId: string): Promise<ProductDetails[]> => {
    if (!userId || !locationId) throw new HttpError(400, "El ID de usuario y de locación son obligatorios");
    return await this.productUserRepository.getInventoryByLocationUser(userId, locationId);
  };

  public updateProductUserData = async (id: string, userId: string, data: UpdateProductUserData): Promise<ProductUser> => {
    if (!id || !userId) throw new HttpError(400, "Identificadores inválidos para la actualización");

    const existingProduct = await this.productUserRepository.getProductUserById(id, userId);
    if (!existingProduct) throw new HttpError(404, "El producto no existe o no tienes autorización para modificarlo");

    if (data.quantity !== undefined && data.quantity <= 0) throw new HttpError(400, "La cantidad debe ser mayor a 0");

    return await this.productUserRepository.updateProductUserData(id, data);
  };

  public deleteProductUser = async (id: string, userId: string): Promise<boolean> => {
    if (!id || !userId) throw new HttpError(400, "Identificadores requeridos para la eliminación");
    const isDeleted = await this.productUserRepository.deleteProductUser(id, userId);
    if (!isDeleted) throw new HttpError(404, "El producto no existe o no tienes autorización para eliminarlo");
    return true;
  };

  public getExpirationProducts = async (daysAhead: number = 3): Promise<ExpirationProductsUser[]> => {
  if (daysAhead < 0) throw new HttpError(400, "Los días a evaluar deben ser mayores o iguales a 0");

  // Desde hoy a las 00:00 UTC hasta el final del día objetivo
  const startMs = getTodayUtcMs();
  const startDay = new Date(startMs);
  const finishDay = new Date(startMs + (daysAhead + 1) * DAY_MS - 1);

  return await this.productUserRepository.getExpirationProductos(startDay, finishDay);
};
}

export default ProductUserService;