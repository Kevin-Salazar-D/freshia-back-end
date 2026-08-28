// Importamos interfaces
import type { Category, CategoryInterfaz } from "../interfaces/inventory.interfaces.js";
import type CategoryRepository from "../repository/category.repository.js";
import { HttpError } from "../utils/http.error.js";

class CategoryService {
  
  private categoryRepository: CategoryRepository;

  constructor(categoryRepository: CategoryRepository) {
    this.categoryRepository = categoryRepository;
  }

  public async createCategory(data: CategoryInterfaz) {
    if (!data.name) throw new HttpError(400, "Error: no se proporcionó un nombre para la nueva categoría.");

    const verifyCategory = await this.categoryRepository.verifyCategory(data.name);

    if (verifyCategory) throw new HttpError(409, "Categoría repetida. Intente con otra.");
    
    const newCategory = await this.categoryRepository.createCategory(data);
    return newCategory;
  } 

  public async updateCategory(id: string, data: CategoryInterfaz) {

    if (!id || !data.name) throw new HttpError(400, "Error: no se proporcionó el ID o el nuevo nombre solicitado.");

    const verifyCategory = await this.categoryRepository.verifyCategory(data.name);
    if (verifyCategory) throw new HttpError(409, "Categoría repetida. No puedes nombrar una categoría con un nombre en uso.");
    
    const updateCategory = await this.categoryRepository.updateCategory(id, data);
    return updateCategory;
  }

  public async deleteCategory(id: string) {
    
    if (!id) throw new HttpError(400, "Error: no se proporcionó el ID solicitado para eliminar.");
    
    const deleteCategory = await this.categoryRepository.deleteCategory(id);
    return deleteCategory;
  }

  public async getCategories() {
    const getData = await this.categoryRepository.getCategories();
    if(await getData.length === 0) throw new HttpError(409, "No hay categorias por mostrar");
    return getData;
  }

}

export default CategoryService;