import { neon } from "@neondatabase/serverless";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sql = neon(process.env.DATABASE_URL!);

  // 1. The bill itself
  const tabs = await sql`SELECT * FROM tabs WHERE id = ${id}`;
  if (tabs.length === 0) {
    return Response.json({ error: "Tab not found" }, { status: 404 });
  }
  const tab = tabs[0];

  // 2. Its people and 3. its items
  const people = await sql`SELECT id, name FROM people WHERE tab_id = ${id}`;
  const items = await sql`SELECT id, name, price_cents FROM items WHERE tab_id = ${id}`;

  // 4. Who had what, for this bill's items
  const splits = await sql`
    SELECT s.item_id, s.person_id
    FROM item_splits s
    JOIN items i ON i.id = s.item_id
    WHERE i.tab_id = ${id}
  `;

  // Glue it back into the shape the app uses
  return Response.json({
    id: tab.id,
    paidBy: tab.paid_by ?? "",
    taxCents: tab.tax_cents,
    tipCents: tab.tip_cents,
    splitTip: tab.split_tip,
    people: people,
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      priceCents: item.price_cents,
      splitAmongst: splits
        .filter((s) => s.item_id === item.id)
        .map((s) => s.person_id),
    })),
  });
}