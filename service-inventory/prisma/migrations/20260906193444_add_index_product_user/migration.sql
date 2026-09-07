-- CreateIndex
CREATE INDEX "product_users_user_id_expiration_date_idx" ON "product_users"("user_id", "expiration_date");

-- CreateIndex
CREATE INDEX "product_users_location_storage_id_idx" ON "product_users"("location_storage_id");
