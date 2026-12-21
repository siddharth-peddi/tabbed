import { neon } from "@neondatabase/serverless"

export async function GET() {
    const sql = neon(process.env.DATABASE_URL!);
    const rows = await sql`SELECT now() AS time`;
    return Response.json({ ok: true, databaseTime: rows[0].time });
}