import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  doublePrecision,
  timestamp,
  jsonb,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const admins = pgTable("admins", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 32 }).notNull().default("admin"), // 'super_admin' | 'admin'
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const visitPurposes = pgTable("visit_purposes", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const referralSources = pgTable("referral_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const visitors = pgTable(
  "visitors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    origin: varchar("origin", { length: 200 }).notNull(),
    photoUrl: text("photo_url").notNull(),
    photoPublicId: text("photo_public_id").notNull(),
    latitude: doublePrecision("latitude").notNull(),
    longitude: doublePrecision("longitude").notNull(),
    locationAccuracy: doublePrecision("location_accuracy"),
    locationCapturedAt: timestamp("location_captured_at", { withTimezone: true }).notNull(),
    visitPurposeId: uuid("visit_purpose_id")
      .notNull()
      .references(() => visitPurposes.id, { onDelete: "restrict" }),
    referralSourceId: uuid("referral_source_id")
      .notNull()
      .references(() => referralSources.id, { onDelete: "restrict" }),
    otherPurpose: varchar("other_purpose", { length: 200 }),
    otherReferral: varchar("other_referral", { length: 200 }),
    visitedAt: timestamp("visited_at", { withTimezone: true }).defaultNow().notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("visitors_visited_at_idx").on(table.visitedAt),
    index("visitors_name_idx").on(table.name),
    index("visitors_purpose_idx").on(table.visitPurposeId),
    index("visitors_referral_idx").on(table.referralSourceId),
    check("visitors_lat_check", sql`${table.latitude} >= -90 AND ${table.latitude} <= 90`),
    check("visitors_lng_check", sql`${table.longitude} >= -180 AND ${table.longitude} <= 180`),
  ]
);

export const galleryImages = pgTable(
  "gallery_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    imageUrl: text("image_url").notNull(),
    storagePublicId: text("storage_public_id"),
    title: varchar("title", { length: 160 }).notNull(),
    caption: text("caption"),
    displayOrder: integer("display_order").default(0).notNull(),
    isHero: boolean("is_hero").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("gallery_order_idx").on(table.displayOrder),
    index("gallery_hero_active_idx").on(table.isHero, table.isActive),
  ]
);

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: jsonb("setting_value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    adminId: uuid("admin_id").references(() => admins.id, { onDelete: "set null" }),
    action: varchar("action", { length: 80 }).notNull(),
    entityType: varchar("entity_type", { length: 80 }).notNull(),
    entityId: varchar("entity_id", { length: 120 }),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("audit_logs_created_at_idx").on(table.createdAt)]
);

export type Admin = typeof admins.$inferSelect;
export type Visitor = typeof visitors.$inferSelect;
export type VisitPurpose = typeof visitPurposes.$inferSelect;
export type ReferralSource = typeof referralSources.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
