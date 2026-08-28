-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(60) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "location_storage" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(50) NOT NULL,

    CONSTRAINT "location_storage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_products" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(50) NOT NULL,
    "description" TEXT NOT NULL,
    "unit" VARCHAR(30) NOT NULL,
    "default_expiration_days" INTEGER NOT NULL,
    "category_id" UUID NOT NULL,

    CONSTRAINT "inventory_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "quantity" INTEGER NOT NULL,
    "expiration_date" DATE NOT NULL,
    "user_id" UUID NOT NULL,
    "inventory_product_id" UUID NOT NULL,
    "location_storage_id" UUID NOT NULL,

    CONSTRAINT "product_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "location_storage_name_key" ON "location_storage"("name");

-- AddForeignKey
ALTER TABLE "inventory_products" ADD CONSTRAINT "inventory_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_users" ADD CONSTRAINT "product_users_inventory_product_id_fkey" FOREIGN KEY ("inventory_product_id") REFERENCES "inventory_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_users" ADD CONSTRAINT "product_users_location_storage_id_fkey" FOREIGN KEY ("location_storage_id") REFERENCES "location_storage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
