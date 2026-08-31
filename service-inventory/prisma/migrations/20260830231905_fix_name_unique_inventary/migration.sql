/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `inventory_products` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "inventory_products_name_key" ON "inventory_products"("name");
