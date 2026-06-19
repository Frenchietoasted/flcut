CREATE TABLE "links" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"original_url" text NOT NULL,
	"custom_alias" varchar(100),
	"max_clicks" integer,
	"current_clicks" integer DEFAULT 0 NOT NULL,
	"activates_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "links_custom_alias_unique" UNIQUE("custom_alias")
);
