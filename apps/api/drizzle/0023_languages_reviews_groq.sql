ALTER TYPE "public"."ai_provider" ADD VALUE 'groq';--> statement-breakpoint
ALTER TABLE "guided_courses" ADD COLUMN "language" text DEFAULT 'English' NOT NULL;--> statement-breakpoint
ALTER TABLE "guided_courses" ADD COLUMN "reuse_key" text;--> statement-breakpoint
ALTER TABLE "tutor_sessions" ADD COLUMN "outline" jsonb;--> statement-breakpoint
ALTER TABLE "tutor_sessions" ADD COLUMN "language" text DEFAULT 'English' NOT NULL;--> statement-breakpoint
ALTER TABLE "tutor_sessions" ADD COLUMN "reuse_key" text;--> statement-breakpoint
CREATE INDEX "guided_courses_reuse_key_index" ON "guided_courses" USING btree ("reuse_key");--> statement-breakpoint
CREATE INDEX "tutor_sessions_reuse_key_index" ON "tutor_sessions" USING btree ("reuse_key");