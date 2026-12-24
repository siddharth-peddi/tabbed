import { neon } from "@neondatabase/serverless";
import { connection } from "next/server";

export async function GET() {
  await connection();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT now() AS time`;
  return Response.json({ ok: true, databaseTime: rows[0].time });
}