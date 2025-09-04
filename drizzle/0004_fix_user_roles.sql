-- Migração manual para converter roles antigos
-- Converter 'admin' para 'super_admin'
UPDATE users SET role = 'super_admin' WHERE role = 'admin';

-- Agora aplicar a migração do schema
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
DROP TYPE IF EXISTS "public"."user_role";
CREATE TYPE "public"."user_role" AS ENUM('super_admin', 'clinic_admin', 'user');
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'user'::"public"."user_role";
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."user_role" USING "role"::"public"."user_role";
ALTER TABLE "clinics" ADD COLUMN IF NOT EXISTS "description" text;
