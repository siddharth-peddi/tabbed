"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Person, Item } from "../../types";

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

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-semibold">Saved tab</h1>
      <p>
        {tab.people.length} people, {tab.items.length} items
      </p>
    </main>
  );
}