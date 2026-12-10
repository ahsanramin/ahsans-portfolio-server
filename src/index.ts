import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import multer from "multer";
import { ObjectId } from "mongodb";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { adminEmail, getAuth, memoryAuthDb, ROLES, seedAdmin, type Role } from "./auth.js";
import { notifyNewMessage } from "./mail.js";
import {
  COLLECTIONS, deleteItem, deleteMessage, getDb, getSettings, initStore, insertItem,
  insertMessage, listItems, listMessages, newId, updateItem, updateMessage, updateSettings,
  type CollectionName,
} from "./store.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

app.use(cors({ origin: [CLIENT_URL], credentials: true }));
// Serverless cold start: wait for DB connect + seed before serving any request,
// otherwise the first request can see empty collections ("0 projects").
const ready: Promise<void> = initStore().then(() => seedAdmin()).catch((err) => {
  console.error("Store init failed:", err instanceof Error ? err.message : err);
});
app.use(async (_req, _res, next) => { await ready; next(); });
app.use(express.json({ limit: "2mb" }));

const ok = (res: Response, data: unknown, status = 200) => res.status(status).json({ success: true, data });
const fail = (res: Response, message: string, status = 400) => res.status(status).json({ success: false, message });

interface SessionUser { id: string; name: string; email: string; role: Role; image?: string | null }

async function sessionUser(req: Request): Promise<SessionUser | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) }).catch(() => null);
  if (!session?.user) return null;
  const u = session.user as typeof session.user & { role?: string };
  return { id: u.id, name: u.name, email: u.email, role: (u.email.toLowerCase() === adminEmail() ? "admin" : ROLES.includes(u.role as Role) ? u.role : "member") as Role, image: u.image };
}

const requireRole = (roles: Role[]) => async (req: Request, res: Response, next: NextFunction) => {
  const user = await sessionUser(req);
  if (!user) return fail(res, "Please log in first.", 401);
  if (!roles.includes(user.role)) return fail(res, "You do not have permission to do this.", 403);
  (req as Request & { user: SessionUser }).user = user;
  next();
};
const reqUser = (req: Request) => (req as Request & { user: SessionUser }).user;
const isCollection = (v: string): v is CollectionName => (COLLECTIONS as readonly string[]).includes(v);

// ---- Better Auth (email/password + Google) ----
app.all("/api/auth/*", async (req, res) => {
  const auth = await getAuth();
  return toNodeHandler(auth)(req, res);
});

// ---- Health / root ----
app.get("/", (req, res) => {
  if (!req.accepts("html") || req.accepts(["json", "html"]) === "json") {
    return ok(res, { name: "Ahsan Portfolio Server", status: "running", version: "1.0.0" });
  }
  res.type("html").send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ahsan Portfolio Server — Aurum Prime</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,Segoe UI,Roboto,sans-serif;color:#fff;min-height:100vh;
background:radial-gradient(900px 480px at 15% -10%,rgba(11,122,85,.45),transparent 60%),radial-gradient(800px 420px at 90% 0%,rgba(201,162,39,.35),transparent 55%),linear-gradient(135deg,#07182e,#0b2440 55%,#065f46 130%)}
.wrap{max-width:960px;margin:0 auto;padding:64px 24px}
.badge{display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.1);color:#6ee7b7;font-weight:700;font-size:13px}
h1{font-size:clamp(34px,6vw,56px);margin:18px 0 8px;line-height:1.1}
.gold{background:linear-gradient(90deg,#f5d67b,#c9a227,#34d399);-webkit-background-clip:text;background-clip:text;color:transparent}
p.lead{color:rgba(255,255,255,.85);font-size:18px;max-width:680px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:36px}
.card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:22px;backdrop-filter:blur(8px);box-shadow:0 24px 60px -24px rgba(0,0,0,.5)}
.card h3{margin:0 0 10px;color:#f5d67b}code{color:#6ee7b7;font-size:13px}li{margin:6px 0;color:rgba(255,255,255,.85)}
a.btn{display:inline-block;margin:24px 10px 0 0;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none;color:#fff;background:linear-gradient(90deg,#0b7a55,#10b981);box-shadow:0 18px 40px -16px rgba(16,185,129,.7)}
a.ghost{background:transparent;border:1px solid rgba(255,255,255,.4)}
footer{margin-top:48px;color:rgba(255,255,255,.6);font-size:14px}
</style></head><body><div class="wrap">
<span class="badge">● Status: Running · v1.0.0</span>
<h1>Ahsan Portfolio <span class="gold">Server</span></h1>
<p class="lead">Premium full-stack API for Ahsan Labib Ramin's portfolio — authentication with Google sign-in, role-based dashboard CRUD, image uploads and a contact-message inbox. Aurum Prime design family: navy, emerald and gold.</p>
<a class="btn" href="https://ahsans-portfolio-black.vercel.app">Visit Portfolio ↗</a>
<a class="btn ghost" href="https://github.com/ahsanramin/ahsans-portfolio-server">GitHub ↗</a>
<div class="grid">
<div class="card"><h3>Health</h3><ul><li><code>GET /api/health</code></li><li><code>GET /api/settings</code></li></ul></div>
<div class="card"><h3>Content API</h3><ul><li><code>GET /api/content/:collection</code></li><li><code>POST/PUT/DELETE /api/content/:collection</code></li><li>projects · skills · services · posts</li></ul></div>
<div class="card"><h3>Auth & Dashboard</h3><ul><li><code>/api/auth/*</code> — email + Google</li><li><code>GET /api/dashboard</code></li><li><code>POST /api/upload</code> — admin/editor</li></ul></div>
<div class="card"><h3>Messages & Users</h3><ul><li><code>POST /api/messages</code></li><li><code>GET/PATCH/DELETE /api/messages</code></li><li><code>/api/users</code> — admin only</li></ul></div>
</div>
<footer>© ${new Date().getFullYear()} Ahsan Labib Ramin · Next.js · Express.js · MongoDB · Better Auth</footer>
</div></body></html>`);
});
app.get("/api/health", (_req, res) => ok(res, { status: "ok", database: getDb() ? "mongodb" : "in-memory" }));

// ---- Settings / profile ----
app.get("/api/settings", async (_req, res) => ok(res, await getSettings()));
app.put("/api/settings", requireRole(["admin"]), async (req, res) => {
  if (!req.body || typeof req.body !== "object") return fail(res, "Invalid data.");
  ok(res, await updateSettings(req.body));
});

// ---- Content CRUD: projects, skills, services, testimonials, posts, experience ----
app.get("/api/content/:collection", async (req, res) => {
  if (!isCollection(String(req.params.collection))) return fail(res, "Unknown collection.", 404);
  ok(res, await listItems(req.params.collection as CollectionName));
});
app.post("/api/content/:collection", requireRole(["admin", "editor"]), async (req, res) => {
  if (!isCollection(String(req.params.collection))) return fail(res, "Unknown collection.", 404);
  if (!req.body || typeof req.body !== "object") return fail(res, "Invalid data.");
  const existing = await listItems(req.params.collection as CollectionName);
  const id = req.body.id && !existing.some((i) => i.id === req.body.id) ? String(req.body.id) : newId(String(req.params.collection).slice(0, -1));
  ok(res, await insertItem(req.params.collection as CollectionName, { ...req.body, id }), 201);
});
app.put("/api/content/:collection", requireRole(["admin", "editor"]), async (req, res) => {
  if (!isCollection(String(req.params.collection))) return fail(res, "Unknown collection.", 404);
  if (!req.body?.id) return fail(res, "Item id is required.");
  const updated = await updateItem(req.params.collection as CollectionName, String(req.body.id), req.body);
  return updated ? ok(res, updated) : fail(res, "Item not found.", 404);
});
app.delete("/api/content/:collection", requireRole(["admin"]), async (req, res) => {
  if (!isCollection(String(req.params.collection))) return fail(res, "Unknown collection.", 404);
  if (!req.body?.id) return fail(res, "Item id is required.");
  const removed = await deleteItem(req.params.collection as CollectionName, String(req.body.id));
  return removed ? ok(res, { id: req.body.id }) : fail(res, "Item not found.", 404);
});

// ---- Image upload (admin/editor) -> ImgBB ----
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPEG, PNG, WebP or GIF images are allowed."));
  },
});
app.post("/api/upload", requireRole(["admin", "editor"]), (req, res) => {
  upload.single("image")(req, res, async (err: unknown) => {
    if (err) return fail(res, err instanceof Error ? err.message : "Upload failed.", 400);
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) return fail(res, "No image file received. Choose an image first.", 400);
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) return fail(res, "Image upload is not configured: set IMGBB_API_KEY in the server environment variables, or paste an image URL instead.", 503);
    try {
      const form = new FormData();
      form.append("image", file.buffer.toString("base64"));
      form.append("name", file.originalname.replace(/\.[^.]+$/, ""));
      const imgRes = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: "POST", body: form, signal: AbortSignal.timeout(45000),
      });
      const json = (await imgRes.json().catch(() => null)) as { success?: boolean; data?: { url?: string; display_url?: string; thumb?: { url?: string } } } | null;
      if (!imgRes.ok || !json?.success || !json.data?.url) return fail(res, "ImgBB upload failed. Check IMGBB_API_KEY or paste an image URL instead.", 502);
      ok(res, { url: json.data.url, displayUrl: json.data.display_url ?? json.data.url, thumbUrl: json.data.thumb?.url ?? json.data.url }, 201);
    } catch {
      fail(res, "Image upload failed. Please try again or paste an image URL instead.", 502);
    }
  });
});

// ---- Messages ----
app.post("/api/messages", async (req, res) => {
  const { name, email, subject, body } = req.body ?? {};
  if (!name || !email || !body) return fail(res, "Name, email and message are required.");
  const message = await insertMessage({
    id: newId("msg"), name: String(name), email: String(email),
    subject: String(subject || "Portfolio contact"), body: String(body),
    read: false, createdAt: new Date().toISOString(),
  });
  void notifyNewMessage(message);
  ok(res, message, 201);
});
app.get("/api/messages", requireRole(["admin", "editor", "member"]), async (_req, res) => ok(res, await listMessages()));
app.patch("/api/messages", requireRole(["admin", "editor"]), async (req, res) => {
  await updateMessage(String(req.body?.id), Boolean(req.body?.read));
  ok(res, { id: req.body?.id, read: Boolean(req.body?.read) });
});
app.delete("/api/messages", requireRole(["admin"]), async (req, res) => {
  await deleteMessage(String(req.body?.id));
  ok(res, { id: req.body?.id });
});

// ---- Users (admin only) ----
type RawUser = Record<string, unknown>;
const publicUser = (u: RawUser) => ({
  id: String(u.id ?? u._id), name: u.name, email: u.email,
  role: ROLES.includes(u.role as Role) ? u.role : "member",
  image: u.image ?? null, createdAt: u.createdAt ?? null,
});
async function rawUsers(): Promise<RawUser[]> {
  const db = getDb();
  if (!db) return memoryAuthDb.user;
  return (await db.collection("user").find({}).toArray()) as RawUser[];
}
async function patchRawUser(id: string, patch: RawUser): Promise<boolean> {
  const db = getDb();
  if (!db) {
    const u = memoryAuthDb.user.find((x) => String(x.id) === id);
    if (!u) return false;
    Object.assign(u, patch);
    return true;
  }
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id as never };
  const res = await db.collection("user").updateOne(filter, { $set: patch });
  return res.matchedCount > 0;
}
async function deleteRawUser(id: string): Promise<void> {
  const db = getDb();
  if (!db) {
    memoryAuthDb.user = memoryAuthDb.user.filter((x) => String(x.id) !== id);
    memoryAuthDb.session = memoryAuthDb.session.filter((x) => String(x.userId) !== id);
    memoryAuthDb.account = memoryAuthDb.account.filter((x) => String(x.userId) !== id);
    return;
  }
  const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id as never };
  await db.collection("user").deleteOne(filter);
  await db.collection("session").deleteMany({ userId: id });
  await db.collection("account").deleteMany({ userId: id });
}

app.get("/api/users", requireRole(["admin"]), async (_req, res) => ok(res, (await rawUsers()).map(publicUser)));
app.post("/api/users", requireRole(["admin"]), async (req, res) => {
  const { name, email, password, role } = req.body ?? {};
  if (!name || !email || !password) return fail(res, "Name, email and password are required.");
  if (!ROLES.includes(role)) return fail(res, "Invalid role.");
  const auth = await getAuth();
  try {
    const created = await auth.api.signUpEmail({ body: { name: String(name), email: String(email).toLowerCase(), password: String(password) } });
    await patchRawUser(created.user.id, { role });
    ok(res, { ...publicUser(created.user as RawUser), role }, 201);
  } catch (err) {
    fail(res, err instanceof Error ? err.message : "Could not create user.", 409);
  }
});
app.put("/api/users", requireRole(["admin"]), async (req, res) => {
  const { id, name, role } = req.body ?? {};
  if (!id) return fail(res, "User id is required.");
  if (role && !ROLES.includes(role)) return fail(res, "Invalid role.");
  if (String(id) === reqUser(req).id && role && role !== "admin") return fail(res, "You cannot remove your own admin role.");
  const patch: RawUser = {};
  if (name) patch.name = String(name);
  if (role) patch.role = role;
  const done = await patchRawUser(String(id), patch);
  return done ? ok(res, { id, ...patch }) : fail(res, "User not found.", 404);
});
app.delete("/api/users", requireRole(["admin"]), async (req, res) => {
  const { id } = req.body ?? {};
  if (!id) return fail(res, "User id is required.");
  if (String(id) === reqUser(req).id) return fail(res, "You cannot delete your own account.");
  await deleteRawUser(String(id));
  ok(res, { id });
});

// ---- Dashboard aggregate ----
app.get("/api/dashboard", requireRole(["admin", "editor", "member"]), async (req, res) => {
  const user = reqUser(req);
  const [projects, skills, services, testimonials, posts, experience, process, messages, settings] = await Promise.all([
    listItems("projects"), listItems("skills"), listItems("services"), listItems("testimonials"),
    listItems("posts"), listItems("experience"), listItems("process"), listMessages(), getSettings(),
  ]);
  ok(res, {
    me: user,
    stats: {
      projects: projects.length, skills: skills.length, services: services.length,
      testimonials: testimonials.length, posts: posts.length, experience: experience.length,
      process: process.length, messages: messages.length, unread: messages.filter((m) => !m.read).length,
    },
    projects, skills, services, testimonials, posts, experience, process, messages, settings,
    users: user.role === "admin" ? (await rawUsers()).map(publicUser) : [],
  });
});

app.use((_req, res) => fail(res, "Route not found.", 404));

async function start() {
  await ready;
  app.listen(PORT, () => console.log(`🚀 Portfolio server running on http://localhost:${PORT}`));
}

// Vercel serverless: export app; local/traditional hosts: listen.
if (process.env.VERCEL) {
  void ready;
} else {
  void start();
}
export default app;
