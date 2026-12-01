CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS "admins" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(120) NOT NULL,
  "email" varchar(190) NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "role" varchar(32) DEFAULT 'admin' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "visit_purposes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(120) NOT NULL UNIQUE,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "referral_sources" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(120) NOT NULL UNIQUE,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "visitors" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(160) NOT NULL,
  "origin" varchar(200) NOT NULL,
  "photo_url" text NOT NULL,
  "photo_public_id" text NOT NULL,
  "latitude" double precision NOT NULL,
  "longitude" double precision NOT NULL,
  "location_accuracy" double precision,
  "location_captured_at" timestamp with time zone NOT NULL,
  "visit_purpose_id" uuid NOT NULL REFERENCES "visit_purposes"("id") ON DELETE RESTRICT,
  "referral_source_id" uuid NOT NULL REFERENCES "referral_sources"("id") ON DELETE RESTRICT,
  "other_purpose" varchar(200),
  "other_referral" varchar(200),
  "visited_at" timestamp with time zone DEFAULT now() NOT NULL,
  "consent_at" timestamp with time zone NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "visitors_lat_check" CHECK ("latitude" >= -90 AND "latitude" <= 90),
  CONSTRAINT "visitors_lng_check" CHECK ("longitude" >= -180 AND "longitude" <= 180)
);

CREATE INDEX IF NOT EXISTS "visitors_visited_at_idx" ON "visitors" ("visited_at");
CREATE INDEX IF NOT EXISTS "visitors_name_idx" ON "visitors" ("name");
CREATE INDEX IF NOT EXISTS "visitors_purpose_idx" ON "visitors" ("visit_purpose_id");
CREATE INDEX IF NOT EXISTS "visitors_referral_idx" ON "visitors" ("referral_source_id");

CREATE TABLE IF NOT EXISTS "gallery_images" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "image_url" text NOT NULL,
  "storage_public_id" text,
  "title" varchar(160) NOT NULL,
  "caption" text,
  "display_order" integer DEFAULT 0 NOT NULL,
  "is_hero" boolean DEFAULT false NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "gallery_order_idx" ON "gallery_images" ("display_order");
CREATE INDEX IF NOT EXISTS "gallery_hero_active_idx" ON "gallery_images" ("is_hero", "is_active");

CREATE TABLE IF NOT EXISTS "site_settings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "setting_key" varchar(100) NOT NULL UNIQUE,
  "setting_value" jsonb NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "admin_id" uuid REFERENCES "admins"("id") ON DELETE SET NULL,
  "action" varchar(80) NOT NULL,
  "entity_type" varchar(80) NOT NULL,
  "entity_id" varchar(120),
  "metadata" jsonb,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "audit_logs_created_at_idx" ON "audit_logs" ("created_at");
