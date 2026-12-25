ALTER TABLE "enrollments" ADD COLUMN "selected_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD COLUMN "remember" boolean DEFAULT true NOT NULL;