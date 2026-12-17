ALTER TABLE "testimonial" ADD COLUMN "service_id" uuid;--> statement-breakpoint
ALTER TABLE "testimonial" ADD CONSTRAINT "testimonial_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "testimonial_service_idx" ON "testimonial" USING btree ("service_id");