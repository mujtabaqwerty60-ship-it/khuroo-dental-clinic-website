import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const clinicAdmins = mysqlTable("clinic_admins", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastSignedInAt: timestamp("last_signed_in_at"),
});

export const doctors = mysqlTable("clinic_doctors", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  bio: text("bio").notNull(),
  qualifications: varchar("qualifications", { length: 300 }),
  initials: varchar("initials", { length: 12 }).notNull(),
  visiting: boolean("visiting").default(false).notNull(),
  profilePending: boolean("profile_pending").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: int("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const clinicServices = mysqlTable("clinic_services", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 140 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: int("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const clinicHours = mysqlTable("clinic_hours", {
  id: int("id").autoincrement().primaryKey(),
  weekday: int("weekday").notNull().unique(),
  dayName: varchar("day_name", { length: 12 }).notNull(),
  opensAt: varchar("opens_at", { length: 5 }),
  closesAt: varchar("closes_at", { length: 5 }),
  closed: boolean("closed").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const appointments = mysqlTable("clinic_appointments", {
  id: int("id").autoincrement().primaryKey(),
  reference: varchar("reference", { length: 36 }).notNull().unique(),
  patientName: varchar("patient_name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  email: varchar("email", { length: 254 }),
  requestedDate: varchar("requested_date", { length: 10 }).notNull(),
  requestedTime: varchar("requested_time", { length: 5 }).notNull(),
  weekday: varchar("weekday", { length: 12 }).notNull(),
  serviceId: int("service_id"),
  customService: varchar("custom_service", { length: 180 }),
  doctorId: int("doctor_id"),
  doctorPreference: varchar("doctor_preference", { length: 180 }),
  notes: varchar("notes", { length: 500 }),
  status: mysqlEnum("status", ["pending", "confirmed", "cancelled", "completed"])
    .default("pending")
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type ClinicAdmin = typeof clinicAdmins.$inferSelect;
export type DoctorProfile = typeof doctors.$inferSelect;
export type ClinicService = typeof clinicServices.$inferSelect;
export type ClinicHour = typeof clinicHours.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
