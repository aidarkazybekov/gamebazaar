"use client";

import { useEffect, useState } from "react";
import {
  api,
  CATEGORY_LABELS,
  type Category,
  type Listing,
} from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

export default function CatalogPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .listings({ q: q || undefined, category: category || undefined })
      .then(setListings)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, category]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Каталог игровых товаров</h1>
        <p className="text-white/50 text-sm">
          Валюта, аккаунты, предметы, бустинг и пополнения от продавцов.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Поиск по названию или игре…"
          className="flex-1 bg-white/5 border border-white/15 rounded-lg px-3 py-2 outline-none focus:border-emerald-400/60"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category | "")}
          className="bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-white"
        >
          <option value="" className="bg-[#0b0e14]">
            Все категории
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-[#0b0e14]">
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/40 bg-red-400/10 text-red-200 px-4 py-3 text-sm">
          Ошибка: {error}. Бэкенд запущен на :8080?
        </div>
      )}

      {loading ? (
        <p className="text-white/40">Загрузка…</p>
      ) : listings.length === 0 ? (
        <p className="text-white/40">Ничего не найдено.</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
