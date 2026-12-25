CREATE TYPE "public"."guided_status" AS ENUM('drafting', 'ready', 'failed');--> statement-breakpoint
CREATE TABLE "guided_courses" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"source_url" text NOT NULL,
	"status" "guided_status" DEFAULT 'drafting' NOT NULL,
	"fail_reason" text,
	"modules" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guided_progress" (
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"module" integer NOT NULL,
	"correct" integer NOT NULL,
	"total" integer NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guided_progress_user_id_course_id_module_pk" PRIMARY KEY("user_id","course_id","module")
);
--> statement-breakpoint
ALTER TABLE "guided_courses" ADD CONSTRAINT "guided_courses_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guided_progress" ADD CONSTRAINT "guided_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guided_progress" ADD CONSTRAINT "guided_progress_course_id_guided_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."guided_courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "guided_courses_owner_id_created_at_index" ON "guided_courses" USING btree ("owner_id","created_at");