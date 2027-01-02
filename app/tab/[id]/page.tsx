"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Person, Item } from "../../types";
import { formatCents } from "../../money";
import { subtotalsByPerson, splitProportionally } from "../../split";
import { Card } from "../../components/Card";

type SavedTab = {
  id: string;
  paidBy: string;
  taxCents: number;
  tipCents: number;
  splitTip: boolean;
  people: Person[];
  items: Item[];
};

export default function TabPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<SavedTab | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const response = await fetch(`/api/tabs/${id}`);
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      setTab(await response.json());
    }
    load();
  }, [id]);

  if (notFound) return <p className="p-6">This tab doesn&apos;t exist.</p>;
  if (!tab) return <p className="p-6">Loading…</p>;

  // Same math as the main page
  const subtotals = subtotalsByPerson(tab.items);
  const taxShares = splitProportionally(tab.taxCents, subtotals);
  const tipShares: Record<string, number> = tab.splitTip
    ? splitProportionally(tab.tipCents, subtotals)
    : tab.paidBy
    ? { [tab.paidBy]: tab.tipCents }
    : {};
  const payer = tab.people.find((person) => person.id === tab.paidBy);

  function totalFor(personId: string) {
    return (
      (subtotals[personId] ?? 0) + (taxShares[personId] ?? 0) + (tipShares[personId] ?? 0)
    );
  }

  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Tabbed</h1>

      <Card title="What was ordered">
        <ul className="divide-y divide-neutral-100">
          {tab.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2">
              <span>{item.name}</span>
              <span className="tabular-nums">{formatCents(item.priceCents)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Who owes what">
        <ul className="divide-y divide-neutral-100">
          {tab.people.map((person) => (
            <li key={person.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">{person.name}</p>
                <p className="text-sm text-neutral-500">
                  {person.id === tab.paidBy
                    ? "Paid the bill"
                    : payer
                    ? `Owes ${payer.name}`
                    : "Share"}
                </p>
              </div>
              <span className="font-medium tabular-nums">
                {formatCents(totalFor(person.id))}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </main>
  );
}