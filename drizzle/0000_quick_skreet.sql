CREATE TABLE "location_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"socket_id" text NOT NULL,
	"username" text NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
