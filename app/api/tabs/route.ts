import { neon } from "@neondatabase/serverless";
import { Person, Item } from "../../types";

export async function POST(request: Request) {
  const body = await request.json();
  const people: Person[] = body.people;
  const items: Item[] = body.items;

  const sql = neon(process.env.DATABASE_URL!);
  const tabId = crypto.randomUUID();

  // Collect every save into one list (nothing runs yet)
  const queries = [
    sql`
      INSERT INTO tabs (id, paid_by, tax_cents, tip_cents, split_tip)
      VALUES (${tabId}, ${body.paidBy || null}, ${body.taxCents}, ${body.tipCents}, ${body.splitTip})
    `,
  ];

  for (const person of people) {
    queries.push(sql`
      INSERT INTO people (id, tab_id, name)
      VALUES (${person.id}, ${tabId}, ${person.name})
    `);
  }

  for (const item of items) {
    queries.push(sql`
      INSERT INTO items (id, tab_id, name, price_cents)
      VALUES (${item.id}, ${tabId}, ${item.name}, ${item.priceCents})
    `);
    for (const personId of item.splitAmongst) {
      queries.push(sql`
        INSERT INTO item_splits (item_id, person_id)
        VALUES (${item.id}, ${personId})
      `);
    }
  }

  // Run them all together: all succeed, or none do
  await sql.transaction(queries);

  return Response.json({ id: tabId }, { status: 201 });
}