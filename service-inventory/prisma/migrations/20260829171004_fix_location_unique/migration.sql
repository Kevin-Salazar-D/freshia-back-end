/*
  Warnings:

  - A unique constraint covering the columns `[name,user_id]` on the table `location_storage` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `user_id` to the `location_storage` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "location_storage_name_key";

-- AlterTable
ALTER TABLE "location_storage" ADD COLUMN     "user_id" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "location_storage_name_user_id_key" ON "location_storage"("name", "user_id");
