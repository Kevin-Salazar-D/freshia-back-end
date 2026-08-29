import type{ Category } from "@prisma/client";
import type { LocationStorage } from "@prisma/client";


//creamos las interfaces de categorias
type CategoryInterfaz = Omit<Category, "id">;
type LocationStorageInterfaz = Omit<LocationStorage, "id" | "status">;

//exportamos los interfaces
export type{
    Category,
    CategoryInterfaz,
    LocationStorageInterfaz,
    LocationStorage
}