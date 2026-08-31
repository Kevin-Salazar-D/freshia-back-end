import type InventoryProductRepository from "../repository/inventoryProduct.repository.js";
import type { InventoryProductInterfaz, UpdateInventoryProduct } from "../interfaces/inventory.interfaces.js";
import { HttpError } from "../utils/http.error.js";

class InventoryProductService {

    private inventory: InventoryProductRepository;
    
    constructor(inventory: InventoryProductRepository){
        this.inventory = inventory;
    }

    public async createProduct(data: InventoryProductInterfaz){
        
        if (!data.name || !data.description || !data.unit || !data.defaultExpirationDays || !data.categoryId) {
            throw new HttpError(400, "Faltan datos obligatorios. Se requiere nombre, descripción, unidad, días de caducidad y categoría.");
        }
        
        const cleanName = data.name.trim();
        const verifyNameProducto = await this.inventory.verifyProduct(cleanName);
        
        if (verifyNameProducto) {
            throw new HttpError(409, `No puedes ingresar '${cleanName}', ya está registrado.`);
        }

        const newProduct = await this.inventory.createProduct({
            ...data,
            name: cleanName
        });

        return newProduct;
    }

    public async updateProduct(id: string, data: UpdateInventoryProduct) {

        if (!id) throw new HttpError(400, "Faltó el ID para actualizar el producto.");

        if (Object.keys(data).length === 0) throw new HttpError(400, "No se enviaron datos para actualizar.");
        
        if (data.name) {
            const cleanName = data.name.trim();
            const existingProduct = await this.inventory.getProductsName(cleanName);
            
            if (existingProduct && existingProduct.id !== id) 
                throw new HttpError(409, `No puedes renombrar a '${cleanName}', ese producto ya está registrado en el catálogo.`);
            
            data.name = cleanName;
        }

        const updatedProduct = await this.inventory.updateProduct(id, data);
        return updatedProduct;
    }

    public async deleteProduct(id: string){
         if (!id) throw new HttpError(400, "Faltó el ID para borrar el producto.");
         return await this.inventory.deleteProduct(id);
    }

    public async getProducts(){
        const products = await this.inventory.getProducts();
        if(products.length === 0) throw new HttpError(404, "No hay productos para mostrar.");
        return products;
    }

    public async getProductsName(name: string){
        if (!name) throw new HttpError(400, "Faltó nombre para buscar el producto.");
        
        const cleanName = name.trim();
        const products = await this.inventory.getProductsName(cleanName);
        
        if(!products) throw new HttpError(404, `No se encontró '${cleanName}', intente con otro.`);
        return products;
    }

    public async getProductsCategory(name: string, categoryID: string){
        if (!name || !categoryID) throw new HttpError(400, "Faltaron datos para la búsqueda.");

        const cleanName = name.trim();
        const productsByCategory = await this.inventory.getProductsCategory(cleanName, categoryID);

        if(productsByCategory.length === 0) throw new HttpError(404, `No se encontraron resultados para '${cleanName}' en esta categoría.`);
        return productsByCategory;
    }
}

export default InventoryProductService;