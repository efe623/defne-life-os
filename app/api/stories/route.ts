import { desc, eq } from "drizzle-orm";
import { ensureStoriesTable, getDb } from "../../../db";
import { stories } from "../../../db/schema";

export async function GET() {
  await ensureStoriesTable();
  const rows = await getDb().select().from(stories).orderBy(desc(stories.id));
  return Response.json({ stories: rows });
}

export async function POST(request: Request) {
  await ensureStoriesTable();
  const payload = (await request.json()) as { title?: string; body?: string };
  const title = payload.title?.trim() ?? "";
  const body = payload.body?.trim() ?? "";
  if (!title || !body) return Response.json({ error: "A title and story are required." }, { status: 400 });
  const [story] = await getDb().insert(stories).values({ title, body }).returning();
  return Response.json({ story }, { status: 201 });
}

export async function DELETE(request: Request) {
  await ensureStoriesTable();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id)) return Response.json({ error: "Invalid story." }, { status: 400 });
  await getDb().delete(stories).where(eq(stories.id, id));
  return Response.json({ ok: true });
}
