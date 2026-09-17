/*
  Warnings:

  - You are about to drop the column `status` on the `location_storage` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "product_users" DROP CONSTRAINT "product_users_location_storage_id_fkey";

-- AlterTable
ALTER TABLE "location_storage" DROP COLUMN "status";

-- AddForeignKey
ALTER TABLE "product_users" ADD CONSTRAINT "product_users_location_storage_id_fkey" FOREIGN KEY ("location_storage_id") REFERENCES "location_storage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
