CREATE TYPE "public"."tutor_confidence" AS ENUM('guess', 'unsure', 'sure');--> statement-breakpoint
CREATE TYPE "public"."tutor_phase" AS ENUM('probe', 'predict', 'check', 'practice', 'done');--> statement-breakpoint
CREATE TABLE "tutor_sessions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"goal" text NOT NULL,
	"phase" "tutor_phase" DEFAULT 'probe' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"tries" integer DEFAULT 0 NOT NULL,
	"plan" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tutor_turns" (
	"id" uuid PRIMARY KEY NOT NULL,
	"session_id" uuid NOT NULL,
	"seq" integer NOT NULL,
	"phase" "tutor_phase" NOT NULL,
	"step" integer,
	"feedback" text NOT NULL,
	"body_md" text NOT NULL,
	"question" text NOT NULL,
	"options" jsonb NOT NULL,
	"answer" text,
	"confidence" "tutor_confidence",
	"thinking" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tutor_turns_seq_unique" UNIQUE("session_id","seq")
);
--> statement-breakpoint
ALTER TABLE "tutor_sessions" ADD CONSTRAINT "tutor_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tutor_turns" ADD CONSTRAINT "tutor_turns_session_id_tutor_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."tutor_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tutor_sessions_user_id_created_at_index" ON "tutor_sessions" USING btree ("user_id","created_at");