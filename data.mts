import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { userData } from "../../db/schema.js";

const MAX_BYTES = 2_000_000;

type Who = { id: string; email: string | null };

// Find out who is calling. First try the login cookie (getUser).
// If that fails, check the "Authorization: Bearer <token>" header with Netlify Identity directly.
async function whoIsCalling(req: Request): Promise<Who | null> {
  try {
    const u = await getUser();
    if (u && u.id) return { id: u.id, email: u.email ?? null };
  } catch (e) {
    console.log("[auth] getUser() threw:", (e as Error).message);
  }

  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    console.log("[auth] 401: no valid login cookie and no Authorization header");
    return null;
  }
  try {
    const res = await fetch(`${new URL(req.url).origin}/.netlify/identity/user`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      console.log(`[auth] 401: Identity rejected the token (status ${res.status})`);
      return null;
    }
    const u = (await res.json()) as { id?: string; email?: string };
    if (!u.id) return null;
    return { id: u.id, email: u.email ?? null };
  } catch (e) {
    console.log("[auth] 401: could not reach Identity:", (e as Error).message);
    return null;
  }
}

export default async (req: Request) => {
  const user = await whoIsCalling(req);
  if (!user) return Response.json({ error: "Not logged in" }, { status: 401 });

  if (req.method === "GET") {
    const [row] = await db.select().from(userData).where(eq(userData.userId, user.id));
    // isNew tells the app whether this account has ever saved anything.
    return Response.json(row ? { isNew: false, data: row.data, updatedAt: row.updatedAt } : { isNew: true, data: null });
  }

  if (req.method === "PUT") {
    const body = await req.text();
    if (body.length > MAX_BYTES) return Response.json({ error: "Data too large" }, { status: 413 });
    let data: unknown;
    try { data = JSON.parse(body); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
    if (!data || typeof data !== "object" || !Array.isArray((data as { expenses?: unknown }).expenses)) {
      return Response.json({ error: "Invalid data" }, { status: 400 });
    }
    const now = new Date();
    await db
      .insert(userData)
      .values({ userId: user.id, email: user.email, data, updatedAt: now })
      .onConflictDoUpdate({ target: userData.userId, set: { data, email: user.email, updatedAt: now } });
    return Response.json({ ok: true, updatedAt: now });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/data" };
