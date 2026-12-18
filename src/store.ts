import { MongoClient, type Db } from "mongodb";
import { seedContent, type Item, type Settings } from "./seed.js";

export const COLLECTIONS = ["projects", "skills", "services", "testimonials", "posts", "experience", "process"] as const;
export type CollectionName = (typeof COLLECTIONS)[number];
export interface Message { id: string; name: string; email: string; subject: string; body: string; read: boolean; createdAt: string; }

/**
 * Content store: MongoDB collections when MONGODB_URI is set (production),
 * otherwise an in-memory seeded store so the server runs locally out of the box.
 * In-memory data is NOT durable — set MONGODB_URI in production.
 */
let db: Db | null = null;
let client: MongoClient | null = null;
const memory: Record<string, Item[]> = {};
let memorySettings: Settings = {};
let memoryMessages: Message[] = [];

export async function connectDb(): Promise<Db | null> {
  if (db) return db;
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  client = new MongoClient(uri);
  await client.connect();
  db = client.db();
  return db;
}

export async function initStore(): Promise<void> {
  const seed = seedContent();
  const database = await connectDb().catch((err) => {
    console.error("MongoDB connection failed, falling back to in-memory store:", err.message);
    return null;
  });
  if (!database) {
    for (const name of COLLECTIONS) memory[name] = [...seed[name]];
    memorySettings = { ...seed.settings };
    console.warn("⚠️  MONGODB_URI not set — using in-memory store (data will not persist).");
    return;
  }
  for (const name of COLLECTIONS) {
    const col = database.collection(name);
    if ((await col.countDocuments()) === 0 && seed[name].length) await col.insertMany(seed[name] as never[]);
  }
  // Skills sync: add any missing seeded skills to an already-seeded production DB
  // (upsert by name, $setOnInsert only) and fill a missing description — admin
  // edits, renames and deletions of other content are never overwritten.
  const aliases: Record<string, string[]> = { HTML: ["HTML5"], CSS: ["CSS3"] };
  for (const skill of seed.skills) {
    const names = [String(skill.name), ...(aliases[String(skill.name)] ?? [])];
    const existing = await database.collection("skills").findOne({ name: { $in: names } });
    if (!existing) {
      await database.collection("skills").insertOne(skill as never);
    } else {
      const patch: Record<string, unknown> = {};
      if (!existing.description) { patch.description = skill.description; patch.category = existing.category || skill.category; }
      if (!existing.logo && skill.logo) patch.logo = skill.logo;
      if (Object.keys(patch).length) await database.collection("skills").updateOne({ _id: existing._id }, { $set: patch });
    }
  }
  // Dedupe skills by name (concurrent cold-start sync can insert duplicates).
  {
    const all = await database.collection("skills").find({}).toArray();
    const seen = new Set<string>();
    for (const doc of all) {
      const key = String(doc.name || "").toLowerCase();
      if (key && seen.has(key)) await database.collection("skills").deleteOne({ _id: doc._id });
      else if (key) seen.add(key);
    }
  }
  // Removed from the portfolio at the owner's request (GitHub repos untouched):
  // delete any existing production rows for these projects on startup.
  await database.collection("projects").deleteMany({
    $or: [
      { id: { $in: ["react-fundamentals", "foundation-program-assignment-1", "qurbanir-hat", "assignment-07"] } },
      { title: { $in: ["React Fundamentals", "Foundation Program Assignment 1", "Qurbanir Hat", "Assignment 07"] } },
    ],
  });
  // Dedupe projects by id (concurrent cold-start inserts can duplicate seed rows).
  {
    const all = await database.collection("projects").find({}).toArray();
    const seen = new Set<string>();
    for (const doc of all) {
      const key = String(doc.id || "");
      if (key && seen.has(key)) await database.collection("projects").deleteOne({ _id: doc._id });
      else if (key) seen.add(key);
    }
  }
  // Projects sync: insert missing seeded projects; force-update image and
  // liveUrl for known seeded projects so real live-site screenshots and
  // correct live links always win over stale/generated-cover data.
  for (const project of seed.projects) {
    const existing = await database.collection("projects").findOne({ id: project.id });
    if (!existing) {
      await database.collection("projects").insertOne(project as never);
    } else {
      const patch: Record<string, unknown> = {};
      if (project.image && existing.image !== project.image) patch.image = project.image;
      if (project.liveUrl && existing.liveUrl !== project.liveUrl) patch.liveUrl = project.liveUrl;
      if (Object.keys(patch).length) {
        await database.collection("projects").updateOne({ _id: existing._id }, { $set: patch });
      }
    }
  }
  // Service prices removed at the owner's request: clear any stored prices.
  await database.collection("services").updateMany({}, { $unset: { price: "" } });
  // Content corrections: force-sync the seeded exp-1 description (no EMS
  // claim) and post-2 excerpt (fix broken encoding) into an already-seeded DB.
  const exp1 = seed.experience.find((i) => i.id === "exp-1");
  if (exp1) await database.collection("experience").updateOne({ id: "exp-1" }, { $set: { description: exp1.description } });
  const post2 = seed.posts.find((i) => i.id === "post-2");
  if (post2) await database.collection("posts").updateOne({ id: "post-2" }, { $set: { excerpt: post2.excerpt } });
  // Education info restored at owner's request (2026-12-15): upsert the
  // Class 9 experience row and force-sync the about text with it.
  const edu2 = seed.experience.find((i) => i.id === "edu-2");
  if (edu2) await database.collection("experience").updateOne({ id: "edu-2" }, { $set: edu2 }, { upsert: true });
  await database.collection("settings").updateOne({ _id: "main" as never }, { $set: { about: seed.settings.about } });
  const settingsCol = database.collection("settings");
  if ((await settingsCol.countDocuments()) === 0) {
    await settingsCol.insertOne({ _id: "main" as never, ...seed.settings });
  } else {
    // Replace broken/unreliable external profile photos with the bundled local photo.
    await settingsCol.updateOne(
      { _id: "main" as never, photo: { $regex: "i\\.ibb\\.co/S4Q46kFP|github\\.com/ahsanramin\\.png" } },
      { $set: { photo: seed.settings.photo } },
    );
  }
  console.log("✅ MongoDB connected and seeded.");
}

const strip = (doc: Record<string, unknown>) => {
  const { _id, ...rest } = doc;
  return rest as Item;
};

export async function listItems(name: CollectionName): Promise<Item[]> {
  if (!db) return memory[name] ?? [];
  const docs = await db.collection(name).find({}).toArray();
  return docs.map((d) => strip(d as Record<string, unknown>));
}

export async function insertItem(name: CollectionName, item: Item): Promise<Item> {
  if (!db) { memory[name].unshift(item); return item; }
  await db.collection(name).insertOne(item as never);
  return item;
}

export async function updateItem(name: CollectionName, id: string, patch: Partial<Item>): Promise<Item | null> {
  const { id: _ignored, ...fields } = patch;
  if (!db) {
    const idx = memory[name].findIndex((i) => i.id === id);
    if (idx === -1) return null;
    memory[name][idx] = { ...memory[name][idx], ...fields, id };
    return memory[name][idx];
  }
  await db.collection(name).updateOne({ id }, { $set: fields });
  const doc = await db.collection(name).findOne({ id });
  return doc ? strip(doc as Record<string, unknown>) : null;
}

export async function deleteItem(name: CollectionName, id: string): Promise<boolean> {
  if (!db) {
    const before = memory[name].length;
    memory[name] = memory[name].filter((i) => i.id !== id);
    return memory[name].length < before;
  }
  const res = await db.collection(name).deleteOne({ id });
  return res.deletedCount > 0;
}

export async function getSettings(): Promise<Settings> {
  if (!db) return memorySettings;
  const doc = await db.collection("settings").findOne({ _id: "main" as never });
  return doc ? (strip(doc as Record<string, unknown>) as Settings) : seedContent().settings;
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  if (!db) { memorySettings = { ...memorySettings, ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) } as Settings; return memorySettings; }
  await db.collection("settings").updateOne({ _id: "main" as never }, { $set: patch }, { upsert: true });
  return getSettings();
}

export async function listMessages(): Promise<Message[]> {
  if (!db) return memoryMessages;
  const docs = await db.collection("messages").find({}).sort({ createdAt: -1 }).toArray();
  return docs.map((d) => strip(d as Record<string, unknown>) as unknown as Message);
}

export async function insertMessage(message: Message): Promise<Message> {
  if (!db) { memoryMessages.unshift(message); return message; }
  await db.collection("messages").insertOne(message as never);
  return message;
}

export async function updateMessage(id: string, read: boolean): Promise<void> {
  if (!db) { const m = memoryMessages.find((x) => x.id === id); if (m) m.read = read; return; }
  await db.collection("messages").updateOne({ id }, { $set: { read } });
}

export async function deleteMessage(id: string): Promise<void> {
  if (!db) { memoryMessages = memoryMessages.filter((m) => m.id !== id); return; }
  await db.collection("messages").deleteOne({ id });
}

export const getDb = () => db;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
