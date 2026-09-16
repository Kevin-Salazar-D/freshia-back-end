-- AlterTable
ALTER TABLE "inventory_products" ADD COLUMN     "refrigerated_expiration_days" INTEGER;

-- AlterTable
ALTER TABLE "location_storage" ADD COLUMN     "is_refrigerated" BOOLEAN NOT NULL DEFAULT false;
