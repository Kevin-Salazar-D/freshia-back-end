import type{ Category } from "@prisma/client";




//creamos las interfaces de categorias
type CategoryInterfaz = Omit<Category, "id">


//exportamos los interfaces
export type{
    Category,
   CategoryInterfaz
}