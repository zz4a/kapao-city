import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());

export const ADMIN_ROLES = ["viewer", "admin", "superadmin"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const admins = pgTable(
  "admins",
  {
    id: id(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").$type<AdminRole>().notNull().default("admin"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check("admins_role_chk", sql`${t.role} in ('viewer','admin','superadmin')`)],
);

export const visitPurposes = pgTable("visit_purposes", {
  id: id(),
  name: text("name").notNull().unique(),
  requiresDetail: boolean("requires_detail").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
});

export const referralSources = pgTable("referral_sources", {
  id: id(),
  name: text("name").notNull().unique(),
  requiresDetail: boolean("requires_detail").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: createdAt(),
});

export const visitors = pgTable(
  "visitors",
  {
    id: id(),
    name: text("name").notNull(),
    origin: text("origin").notNull(),
    photoUrl: text("photo_url").notNull(),
    photoPublicId: text("photo_public_id").notNull(),
    latitude: doublePrecision("latitude").notNull(),
    longitude: doublePrecision("longitude").notNull(),
    locationAccuracy: doublePrecision("location_accuracy"),
    locationCapturedAt: timestamp("location_captured_at", { withTimezone: true }),
    visitPurposeId: uuid("visit_purpose_id")
      .notNull()
      .references(() => visitPurposes.id, { onDelete: "restrict" }),
    referralSourceId: uuid("referral_source_id")
      .notNull()
      .references(() => referralSources.id, { onDelete: "restrict" }),
    otherPurpose: text("other_purpose"),
    otherReferral: text("other_referral"),
    visitedAt: timestamp("visited_at", { withTimezone: true }).notNull().defaultNow(),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    /** Kunci idempoten dari browser agar kirim ganda tidak membuat dua catatan. */
    submissionKey: text("submission_key").unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("visitors_visited_at_idx").on(t.visitedAt),
    index("visitors_name_idx").on(t.name),
    index("visitors_purpose_idx").on(t.visitPurposeId),
    index("visitors_referral_idx").on(t.referralSourceId),
    check("visitors_lat_chk", sql`${t.latitude} between -90 and 90`),
    check("visitors_lng_chk", sql`${t.longitude} between -180 and 180`),
  ],
);

export const galleryImages = pgTable(
  "gallery_images",
  {
    id: id(),
    imageUrl: text("image_url").notNull(),
    /** null jika gambar berasal dari URL online / aset lokal. */
    storagePublicId: text("storage_public_id"),
    title: text("title"),
    caption: text("caption"),
    displayOrder: integer("display_order").notNull().default(0),
    /** Titik fokus (0–100) untuk object-position agar subjek tidak terpotong. */
    focalX: integer("focal_x").notNull().default(50),
    focalY: integer("focal_y").notNull().default(50),
    isHero: boolean("is_hero").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("gallery_order_idx").on(t.displayOrder),
    check("gallery_focal_chk", sql`${t.focalX} between 0 and 100 and ${t.focalY} between 0 and 100`),
  ],
);

export const siteSettings = pgTable("site_settings", {
  id: id(),
  settingKey: text("setting_key").notNull().unique(),
  settingValue: jsonb("setting_value").$type<unknown>().notNull(),
  updatedAt: updatedAt(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    adminId: uuid("admin_id").references(() => admins.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

export type Visitor = typeof visitors.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type Admin = typeof admins.$inferSelect;
