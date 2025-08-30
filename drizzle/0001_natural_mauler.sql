ALTER TABLE "appointments" ADD COLUMN "appointment_price" numeric(10, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "detailed_availability" json;