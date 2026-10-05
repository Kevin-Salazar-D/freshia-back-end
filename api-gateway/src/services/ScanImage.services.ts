import type { InventoryProduct, IAResponse, GetResponseInventoryProduct, ScannedInventoryProduct} from "../interfaces/types";
import CoreFetch from "../utils/coreFetch";
import Logger from "../../config/logs";
import { HttpError } from "../utils/http.error";

class ScanImageService {
  private visionBaseUrl: string;
  private inventoryBaseUrl: string;

  constructor(visionURL: string, inventoryURL: string) {
    this.visionBaseUrl = visionURL;
    this.inventoryBaseUrl = inventoryURL;
  }

  async detectProduct( fileBuffer: Buffer, fileName: string, mimeType: string): Promise<IAResponse> {

    try {
      const visionIAClient = new CoreFetch(this.visionBaseUrl);
      const formData = new FormData();
      const uint8Array = new Uint8Array(fileBuffer);
      const fileBlob = new Blob([uint8Array], { type: mimeType });

      formData.append("file", fileBlob, fileName);

      const response = await visionIAClient.post<IAResponse>(
        "/freshia/ia/vision/detect",
        formData
      );

      if (!response) {
        throw new HttpError(502, "El servicio de visión no devolvió una respuesta válida");
      }

      return response;
    } catch (error: any) {
      if (error instanceof HttpError) throw error;
      Logger.error(`[ScanImageService.detectProduct] Error: ${error.message}`);
      throw new HttpError(502, `Error al comunicarse con el servicio de visión: ${error.message}`);
    }
  }

  // Consulta al catálogo de inventario
  async getProductInventory( nameProduct: string, tokenUser: string): Promise<InventoryProduct | null> {

    const inventoryClient = new CoreFetch(this.inventoryBaseUrl, {
      token: tokenUser,
    });

    try {
      const response = await inventoryClient.get<GetResponseInventoryProduct>(
        `/freshia/inventory/inventory-product/name/${encodeURIComponent(nameProduct)}`
      );

      if (response && response.success && response.data) {
        if (Array.isArray(response.data)) {
          return response.data[0] || null;
        }
        return response.data;
      }

      return null;
    } catch (error: any) {
      Logger.warn(
        `[ScanImageService] Producto no encontrado en catálogo: "${nameProduct}"`
      );
      return null;
    }
  }

  async scanImageProduct( fileBuffer: Buffer, fileName: string,  mimeType: string, authToken: string): Promise<ScannedInventoryProduct[]> {

    if (!fileBuffer || fileBuffer.length === 0) {
      throw new HttpError(400, "El archivo de imagen está vacío o corrupto");
    }

    if (!authToken) {
      throw new HttpError(401, "Token de autorización requerido");
    }

    // detectar con el servicio de IA
    const dataIA: IAResponse = await this.detectProduct(fileBuffer, fileName, mimeType);
    const details = dataIA?.details_items;

    if(!details || !Array.isArray(details) || details.length === 0) {
     throw new HttpError(404, "No se encontro ningun producto");
    }

    const inventoryMap = new Map<string, number>();
    
    for(const itemProduct of details){
      const productName = itemProduct.name;
      if(productName){
        const currentQty = inventoryMap.get(productName)|| 0;
        inventoryMap.set(productName, currentQty + 1); //AQUI SUMAMAMOS UNA NUEVA Cantidacb
      }
    }
    const matchedProducts: ScannedInventoryProduct[] = [];
    //una vez traido los productos ahora si lo buuscamos en el inventario
    //EN TS Y JS EN UN MAP DEBES DESTRCCTURAR EEL OBJETO PARA ACCDER AL VALOR
    for (const [productName, quantity] of inventoryMap) {
        const products = await this.getProductInventory(productName, authToken);

        if(products){
          matchedProducts.push({
            ...products,
            detectedQuantity: quantity
          })
        }
    }

    if(matchedProducts.length === 0){
       throw new HttpError(404, "Se detecto el producto, pero no se encontro en el inventario");
    }
    return matchedProducts;

  }

}

export default ScanImageService;