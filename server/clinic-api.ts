import { randomUUID, scryptSync, timingSafeEqual, createHmac } from "node:crypto";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { Express, Request, Response } from "express";
import { parse as parseCookieHeader } from "cookie";
import { z } from "zod";
import * as dbModule from "./db";
import { appointments, clinicAdmins, clinicHours, clinicServices, doctors } from "../drizzle/schema";

const SESSION_COOKIE = "khuroo_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const sessionSecret = () => process.env.SESSION_SECRET ?? "";
const bootstrapSecret = () => process.env.ADMIN_BOOTSTRAP_TOKEN ?? "";
const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string().min(12).max(200);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function sendError(res: Response, status: number, message: string) {
  return res.status(status).json({ error: message });
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function passwordHash(password: string, salt = randomUUID()) {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, hash] = stored.split(":");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

type SessionPayload = { email: string; exp: number };
function signSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS })).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function readSession(token: string | undefined): SessionPayload | null {
  if (!token || !sessionSecret()) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (!safeEqual(signature, expected)) return null;
  try {
    const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    if (!value.email || value.exp <= Math.floor(Date.now() / 1000)) return null;
    return value;
  } catch {
    return null;
  }
}

function requireSameOrigin(req: Request, res: Response) {
  const origin = req.get("origin");
  const host = req.get("host");
  if (!origin || !host) return sendError(res, 403, "Same-origin request required");
  try {
    if (new URL(origin).host !== host) return sendError(res, 403, "Same-origin request required");
  } catch {
    return sendError(res, 403, "Invalid request origin");
  }
  return null;
}

async function requireAdmin(req: Request, res: Response) {
  const token = parseCookieHeader(req.headers.cookie ?? "")[SESSION_COOKIE];
  const session = readSession(token);
  if (!session) {
    sendError(res, 401, "Admin sign-in required");
    return null;
  }
  const db = await dbModule.getDb();
  if (!db) {
    sendError(res, 503, "Database is not configured");
    return null;
  }
  const [admin] = await db.select({ id: clinicAdmins.id, email: clinicAdmins.email })
    .from(clinicAdmins).where(and(eq(clinicAdmins.email, session.email), eq(clinicAdmins.active, true))).limit(1);
  if (!admin) {
    sendError(res, 401, "Admin account is unavailable");
    return null;
  }
  return admin;
}

function dateParts(dateText: string) {
  if (!datePattern.test(dateText)) return null;
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { year, month, day, weekday: date.getUTCDay() };
}

function todayInSopore() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

const publicRequestSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(30).regex(/^[+0-9 ()-]+$/),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).optional(),
  date: z.string().regex(datePattern),
  time: z.string().regex(timePattern),
  service: z.string().trim().min(1).max(140),
  customService: z.string().trim().max(180).optional().default(""),
  doctorId: z.union([z.number().int().positive(), z.null()]).optional().default(null),
  doctorPreference: z.string().trim().max(180).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
  website: z.string().max(0).optional().default(""),
});

const doctorSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(160),
  bio: z.string().trim().min(2).max(5000),
  qualifications: z.string().trim().max(300).nullable().optional(),
  initials: z.string().trim().min(1).max(12),
  visiting: z.boolean().default(false),
  profilePending: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(-10000).max(10000).default(0),
});
const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().max(500),
  active: z.boolean().default(true),
  sortOrder: z.number().int().min(-10000).max(10000).default(0),
});
const hoursSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  opensAt: z.string().regex(timePattern).nullable(),
  closesAt: z.string().regex(timePattern).nullable(),
  closed: z.boolean(),
});

function publicDoctor(row: typeof doctors.$inferSelect) {
  return { id: row.id, slug: row.slug, name: row.name, role: row.role, bio: row.bio, qualifications: row.qualifications, initials: row.initials, visiting: row.visiting, profilePending: row.profilePending };
}

export function registerClinicApi(app: Express) {
  app.get("/api/health", async (_req, res) => {
    const databaseConfigured = Boolean(process.env.DATABASE_URL);
    const sessionConfigured = sessionSecret().length >= 32;
    if (!databaseConfigured || !sessionConfigured) return res.status(503).json({ status: "setup_required", databaseConfigured, sessionConfigured });
    try {
      const db = await dbModule.getDb();
      await db?.execute(sql`SELECT 1`);
      return res.json({ status: "ok", database: "connected" });
    } catch {
      return res.status(503).json({ status: "database_unavailable" });
    }
  });

  app.get("/api/clinic", async (_req, res) => {
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Clinic data is temporarily unavailable");
    try {
      const [doctorRows, serviceRows, hourRows] = await Promise.all([
        db.select().from(doctors).where(eq(doctors.active, true)).orderBy(asc(doctors.sortOrder), asc(doctors.id)),
        db.select().from(clinicServices).where(eq(clinicServices.active, true)).orderBy(asc(clinicServices.sortOrder), asc(clinicServices.id)),
        db.select().from(clinicHours).orderBy(asc(clinicHours.weekday)),
      ]);
      return res.json({ doctors: doctorRows.map(publicDoctor), services: serviceRows, hours: hourRows });
    } catch (error) {
      console.error("[Clinic API] public content read failed", error instanceof Error ? error.message : "unknown");
      return sendError(res, 503, "Clinic data is temporarily unavailable");
    }
  });

  app.post("/api/appointments", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    const parsed = publicRequestSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Please check the appointment details and try again");
    const input = parsed.data;
    // Honeypot submissions receive a neutral response and are never stored.
    if (input.website) return res.status(201).json({ accepted: true, reference: "received" });
    const parts = dateParts(input.date);
    if (!parts || input.date < todayInSopore()) return sendError(res, 400, "Choose a valid date today or later");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Appointment requests are temporarily unavailable; please contact the clinic directly");
    try {
      const [hour] = await db.select().from(clinicHours).where(eq(clinicHours.weekday, parts.weekday)).limit(1);
      if (!hour || hour.closed || !hour.opensAt || !hour.closesAt) return sendError(res, 400, "The clinic is closed on the selected day");
      const start = Number(input.time.slice(0, 2)) * 60 + Number(input.time.slice(3));
      const open = Number(hour.opensAt.slice(0, 2)) * 60 + Number(hour.opensAt.slice(3));
      const close = Number(hour.closesAt.slice(0, 2)) * 60 + Number(hour.closesAt.slice(3));
      if (start < open || start + 30 > close || start % 30 !== 0) return sendError(res, 400, "Choose a time within the clinic's published opening hours");
      const [service] = await db.select().from(clinicServices).where(and(eq(clinicServices.name, input.service), eq(clinicServices.active, true))).limit(1);
      const customService = input.service === "Something else" ? input.customService : "";
      if (!service && !customService) return sendError(res, 400, "Choose an available service or describe another concern");
      if (input.service === "Something else" && !customService) return sendError(res, 400, "Please describe the service or concern");
      if (input.doctorId !== null) {
        const [doctor] = await db.select({ id: doctors.id }).from(doctors).where(and(eq(doctors.id, input.doctorId), eq(doctors.active, true))).limit(1);
        if (!doctor) return sendError(res, 400, "Choose an available doctor preference");
      }
      const reference = randomUUID();
      await db.insert(appointments).values({
        reference,
        patientName: input.name,
        phone: input.phone,
        email: input.email || null,
        requestedDate: input.date,
        requestedTime: input.time,
        weekday: dayNames[parts.weekday],
        serviceId: service?.id ?? null,
        customService: customService || null,
        doctorId: input.doctorId,
        doctorPreference: input.doctorPreference || null,
        notes: input.notes || null,
        status: "pending",
      });
      return res.status(201).json({ accepted: true, reference, status: "pending", message: "Request received; the clinic must confirm availability." });
    } catch (error) {
      console.error("[Clinic API] appointment creation failed", error instanceof Error ? error.message : "unknown");
      return sendError(res, 503, "Could not save the request. Please contact the clinic directly.");
    }
  });

  app.get("/api/admin/bootstrap-state", async (_req, res) => {
    const db = await dbModule.getDb();
    if (!db) return res.json({ configured: false, bootstrapAvailable: Boolean(bootstrapSecret()) });
    try {
      const [row] = await db.select({ id: clinicAdmins.id }).from(clinicAdmins).limit(1);
      return res.json({ configured: Boolean(row), bootstrapAvailable: !row && Boolean(bootstrapSecret()) });
    } catch {
      return sendError(res, 503, "Database migration is required before admin setup");
    }
  });

  app.post("/api/admin/bootstrap", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    const bodySchema = z.object({ token: z.string().min(16).max(300), email: emailSchema, password: passwordSchema });
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Enter a valid email, a password of at least 12 characters, and the setup token");
    const expected = bootstrapSecret();
    if (!expected || !safeEqual(parsed.data.token, expected)) return sendError(res, 403, "Admin setup is not available or the setup token is invalid");
    if (sessionSecret().length < 32) return sendError(res, 503, "Configure SESSION_SECRET before creating an admin");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      const [existing] = await db.select({ id: clinicAdmins.id }).from(clinicAdmins).limit(1);
      if (existing) return sendError(res, 409, "Admin setup is already complete");
      await db.insert(clinicAdmins).values({ email: parsed.data.email.toLowerCase(), passwordHash: passwordHash(parsed.data.password), active: true });
      res.cookie(SESSION_COOKIE, signSession(parsed.data.email.toLowerCase()), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: SESSION_TTL_SECONDS * 1000 });
      return res.status(201).json({ authenticated: true, email: parsed.data.email.toLowerCase() });
    } catch (error) {
      console.error("[Clinic API] bootstrap failed", error instanceof Error ? error.message : "unknown");
      return sendError(res, 503, "Admin setup could not be completed");
    }
  });

  app.post("/api/admin/login", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    const bodySchema = z.object({ email: emailSchema, password: z.string().min(1).max(200) });
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Enter your email and password");
    if (sessionSecret().length < 32) return sendError(res, 503, "Admin sign-in is not configured");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      const email = parsed.data.email.toLowerCase();
      const [admin] = await db.select().from(clinicAdmins).where(and(eq(clinicAdmins.email, email), eq(clinicAdmins.active, true))).limit(1);
      if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) return sendError(res, 401, "Email or password is incorrect");
      await db.update(clinicAdmins).set({ lastSignedInAt: new Date() }).where(eq(clinicAdmins.id, admin.id));
      res.cookie(SESSION_COOKIE, signSession(email), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: SESSION_TTL_SECONDS * 1000 });
      return res.json({ authenticated: true, email });
    } catch {
      return sendError(res, 503, "Admin sign-in is temporarily unavailable");
    }
  });

  app.post("/api/admin/logout", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    res.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: true, sameSite: "strict", path: "/" });
    return res.json({ authenticated: false });
  });

  app.get("/api/admin/me", async (req, res) => {
    const admin = await requireAdmin(req, res);
    if (!admin) return;
    return res.json({ authenticated: true, email: admin.email });
  });

  app.get("/api/admin/appointments", async (req, res) => {
    if (!await requireAdmin(req, res)) return;
    const status = req.query.status;
    const statuses = ["pending", "confirmed", "cancelled", "completed"] as const;
    if (status && status !== "all" && !statuses.includes(status as typeof statuses[number])) return sendError(res, 400, "Invalid status filter");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    const rows = status && status !== "all"
      ? await db.select().from(appointments).where(eq(appointments.status, status as typeof statuses[number])).orderBy(desc(appointments.createdAt)).limit(250)
      : await db.select().from(appointments).orderBy(desc(appointments.createdAt)).limit(250);
    return res.json({ appointments: rows });
  });

  app.patch("/api/admin/appointments/:reference", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const parsed = z.object({ status: z.enum(["pending", "confirmed", "cancelled", "completed"]) }).safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Invalid appointment status");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    await db.update(appointments).set({ status: parsed.data.status }).where(eq(appointments.reference, req.params.reference));
    return res.json({ updated: true });
  });

  app.get("/api/admin/doctors", async (req, res) => {
    if (!await requireAdmin(req, res)) return;
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    return res.json({ doctors: await db.select().from(doctors).orderBy(asc(doctors.sortOrder), asc(doctors.id)) });
  });

  app.post("/api/admin/doctors", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const parsed = doctorSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Check the doctor profile fields");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      const result = await db.insert(doctors).values(parsed.data);
      return res.status(201).json({ id: result[0].insertId });
    } catch {
      return sendError(res, 409, "Could not create doctor; check that the profile slug is unique");
    }
  });

  app.patch("/api/admin/doctors/:id", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const parsed = doctorSchema.partial().safeParse(req.body);
    const id = Number(req.params.id);
    if (!parsed.success || !Number.isInteger(id) || id <= 0 || Object.keys(parsed.data ?? {}).length === 0) return sendError(res, 400, "Check the doctor profile fields");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      await db.update(doctors).set(parsed.data).where(eq(doctors.id, id));
      return res.json({ updated: true });
    } catch {
      return sendError(res, 409, "Could not update doctor; profile slug may already be used");
    }
  });

  app.get("/api/admin/services", async (req, res) => {
    if (!await requireAdmin(req, res)) return;
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    return res.json({ services: await db.select().from(clinicServices).orderBy(asc(clinicServices.sortOrder), asc(clinicServices.id)) });
  });

  app.post("/api/admin/services", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) return sendError(res, 400, "Check the service fields");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      const result = await db.insert(clinicServices).values(parsed.data);
      return res.status(201).json({ id: result[0].insertId });
    } catch {
      return sendError(res, 409, "Could not create service; check that the slug is unique");
    }
  });

  app.patch("/api/admin/services/:id", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const parsed = serviceSchema.partial().safeParse(req.body);
    const id = Number(req.params.id);
    if (!parsed.success || !Number.isInteger(id) || id <= 0 || Object.keys(parsed.data ?? {}).length === 0) return sendError(res, 400, "Check the service fields");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    try {
      await db.update(clinicServices).set(parsed.data).where(eq(clinicServices.id, id));
      return res.json({ updated: true });
    } catch {
      return sendError(res, 409, "Could not update service; slug may already be used");
    }
  });

  app.get("/api/admin/hours", async (req, res) => {
    if (!await requireAdmin(req, res)) return;
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    return res.json({ hours: await db.select().from(clinicHours).orderBy(asc(clinicHours.weekday)) });
  });

  app.put("/api/admin/hours/:weekday", async (req, res) => {
    const originError = requireSameOrigin(req, res);
    if (originError) return originError;
    if (!await requireAdmin(req, res)) return;
    const weekday = Number(req.params.weekday);
    const parsed = hoursSchema.safeParse({ ...req.body, weekday });
    if (!parsed.success || (!parsed.data.closed && (!parsed.data.opensAt || !parsed.data.closesAt || parsed.data.opensAt >= parsed.data.closesAt))) return sendError(res, 400, "Check the opening and closing times");
    const db = await dbModule.getDb();
    if (!db) return sendError(res, 503, "Database is not configured");
    await db.update(clinicHours).set({ opensAt: parsed.data.closed ? null : parsed.data.opensAt, closesAt: parsed.data.closed ? null : parsed.data.closesAt, closed: parsed.data.closed }).where(eq(clinicHours.weekday, weekday));
    return res.json({ updated: true });
  });
}
