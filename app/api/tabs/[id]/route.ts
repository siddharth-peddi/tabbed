import { neon } from "@neondatabase/serverless";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sql = neon(process.env.DATABASE_URL!);

  const tabs = await sql`SELECT * FROM tabs WHERE id = ${id}`;

  if (tabs.length === 0) {
    return Response.json({ error: "Tab not found" }, { status: 404 });
  }

  return Response.json(tabs[0]);
}