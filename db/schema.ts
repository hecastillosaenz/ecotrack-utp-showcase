import { sql, type SQL } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgSequence,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { CATEGORIES } from "../lib/domain/categories";
import { PRIORITIES } from "../lib/domain/priority";
import { STATUSES } from "../lib/domain/status-labels";
import { ROLES } from "../lib/permissions";

const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map((v) => `'${v}'`).join(", "))})`;

const id = () => uuid().primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const time = (name: string) => timestamp(name, { withTimezone: true });

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text().notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    fullName: text("full_name").notNull(),
    // Clave de la foto de perfil en el bucket privado; null = sin foto (se muestran las iniciales).
    avatarKey: text("avatar_key"),
    // Las sesiones emitidas antes de este momento dejan de valer (B-27).
    passwordChangedAt: time("password_changed_at"),
    role: text({ enum: ROLES }).notNull().default("student"),
    createdAt: createdAt(),
  },
  (t) => [
    check("users_role_check", oneOf(t.role, ROLES)),
    check("users_email_domain_check", sql`${t.email} ~ '^[^@[:space:]]+@utp[.]ac[.]pa$'`),
  ],
);

const LEVELS = ["building", "floor", "space"] as const;

export const campusLocations = pgTable(
  "campus_locations",
  {
    id: id(),
    parentId: uuid("parent_id").references((): AnyPgColumn => campusLocations.id),
    level: text({ enum: LEVELS }).notNull(),
    name: text().notNull(),
    type: text(),
    lat: numeric({ mode: "number" }),
    lng: numeric({ mode: "number" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    unique("campus_locations_parent_name").on(t.parentId, t.name).nullsNotDistinct(),
    check("campus_locations_level_check", oneOf(t.level, LEVELS)),
    index("campus_locations_parent_idx").on(t.parentId),
  ],
);

export const incidentCodeSeq = pgSequence("incident_code_seq");

export const incidents = pgTable(
  "incidents",
  {
    id: id(),
    code: text()
      .notNull()
      .unique()
      .default(
        sql`'ECO-' || to_char(nextval('incident_code_seq'), 'FM9999990000')`,
      ),
    clientRequestId: uuid("client_request_id").notNull().unique(),
    reporterId: uuid("reporter_id")
      .notNull()
      .references(() => users.id),
    category: text({ enum: CATEGORIES }).notNull(),
    categorySuggested: text("category_suggested", { enum: CATEGORIES }),
    categoryCorrected: boolean("category_corrected").notNull().default(false),
    description: text(),
    locationId: uuid("location_id")
      .notNull()
      .references(() => campusLocations.id),
    status: text({ enum: STATUSES }).notNull().default("received"),
    hasRisk: boolean("has_risk").notNull().default(false),
    suggestedPriority: text("suggested_priority", { enum: PRIORITIES }),
    suggestedPriorityReason: text("suggested_priority_reason"),
    confirmedPriority: text("confirmed_priority", { enum: PRIORITIES }),
    duplicateOf: uuid("duplicate_of").references((): AnyPgColumn => incidents.id),
    isSynthetic: boolean("is_synthetic").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: time("updated_at").notNull().defaultNow(),
    resolvedAt: time("resolved_at"),
  },
  (t) => [
    check("incidents_category_check", oneOf(t.category, CATEGORIES)),
    check("incidents_category_suggested_check", oneOf(t.categorySuggested, CATEGORIES)),
    check("incidents_description_check", sql`length(${t.description}) <= 280`),
    check("incidents_status_check", oneOf(t.status, STATUSES)),
    check("incidents_suggested_priority_check", oneOf(t.suggestedPriority, PRIORITIES)),
    check("incidents_confirmed_priority_check", oneOf(t.confirmedPriority, PRIORITIES)),
    check("incidents_duplicate_self_check", sql`${t.duplicateOf} <> ${t.id}`),
    index("incidents_status_created_idx").on(t.status, t.createdAt),
    index("incidents_location_category_created_idx").on(t.locationId, t.category, t.createdAt),
  ],
);

const PHOTO_KINDS = ["report", "closure"] as const;

export const incidentPhotos = pgTable(
  "incident_photos",
  {
    id: id(),
    incidentId: uuid("incident_id")
      .notNull()
      .references(() => incidents.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    kind: text({ enum: PHOTO_KINDS }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check("incident_photos_kind_check", oneOf(t.kind, PHOTO_KINDS)),
    index("incident_photos_incident_idx").on(t.incidentId),
  ],
);

export const incidentEvents = pgTable(
  "incident_events",
  {
    id: id(),
    incidentId: uuid("incident_id")
      .notNull()
      .references(() => incidents.id),
    actorId: uuid("actor_id")
      .notNull()
      .references(() => users.id),
    type: text().notNull(),
    fromStatus: text("from_status", { enum: STATUSES }),
    toStatus: text("to_status", { enum: STATUSES }),
    note: text(),
    payload: jsonb().$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index("incident_events_incident_idx").on(t.incidentId, t.createdAt)],
);

export const maintenanceTasks = pgTable("maintenance_tasks", {
  id: id(),
  incidentId: uuid("incident_id")
    .notNull()
    .unique()
    .references(() => incidents.id, { onDelete: "cascade" }),
  assigneeLabel: text("assignee_label").notNull(),
  assigneeId: uuid("assignee_id").references(() => users.id),
  plannedFor: time("planned_for"),
  startedAt: time("started_at"),
  resolvedAt: time("resolved_at"),
  closureNote: text("closure_note"),
});

export const aiPredictions = pgTable("ai_predictions", {
  id: id(),
  // Sin FK: la clasificación ocurre antes de que la incidencia exista.
  incidentId: uuid("incident_id").notNull(),
  model: text().notNull(),
  modelVersion: text("model_version").notNull(),
  category: text({ enum: CATEGORIES }),
  description: text(),
  needsReview: boolean("needs_review"),
  reason: text(),
  latencyMs: integer("latency_ms").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  costUsd: numeric("cost_usd", { mode: "number" }).notNull().default(0),
  raw: jsonb(),
  createdAt: createdAt(),
});

export const aiUsage = pgTable(
  "ai_usage",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    windowStart: time("window_start").notNull(),
    count: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.userId, t.windowStart] })],
);

// Un intento por fila, antes de comprobar la contraseña; un acierto borra los de su clave (B-27).
export const authAttempts = pgTable(
  "auth_attempts",
  {
    id: id(),
    key: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("auth_attempts_key_idx").on(t.key, t.createdAt), index("auth_attempts_created_idx").on(t.createdAt)],
);

export const aiAlerts = pgTable("ai_alerts", {
  id: id(),
  thresholdPct: integer("threshold_pct").notNull().unique(),
  spendUsd: numeric("spend_usd", { mode: "number" }).notNull(),
  budgetUsd: numeric("budget_usd", { mode: "number" }).notNull(),
  createdAt: createdAt(),
});

export const appConfig = pgTable("app_config", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
});

export const priorityRules = pgTable(
  "priority_rules",
  {
    id: id(),
    kind: text({ enum: ["impact", "urgency"] }).notNull(),
    key: text().notNull(),
    value: text().notNull(),
  },
  (t) => [
    unique("priority_rules_kind_key").on(t.kind, t.key),
    check("priority_rules_kind_check", oneOf(t.kind, ["impact", "urgency"])),
  ],
);

export const slaTargets = pgTable(
  "sla_targets",
  {
    priority: text({ enum: PRIORITIES }).primaryKey(),
    hours: integer().notNull(),
  },
  (t) => [check("sla_targets_hours_check", sql`${t.hours} > 0`)],
);

export const productEvents = pgTable("product_events", {
  id: id(),
  sessionId: uuid("session_id").notNull(),
  userRole: text("user_role").notNull(),
  name: text().notNull(),
  props: jsonb(),
  createdAt: createdAt(),
});

export const referencePhotos = pgTable("reference_photos", {
  imageId: text("image_id").primaryKey(),
  label: text().notNull(),
  kind: text().notNull(),
  source: text().notNull(),
  storageKey: text("storage_key").notNull(),
  createdAt: createdAt(),
});
