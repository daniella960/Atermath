CREATE TABLE "user_data" (
	"user_id" text PRIMARY KEY,
	"email" text,
	"data" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
