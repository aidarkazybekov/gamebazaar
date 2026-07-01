"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  api,
  CATEGORY_LABELS,
  type Category,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

export default function SellPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login?next=/sell");
  }, [authLoading, user, router]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    game: "",
    category: "CURRENCY" as Category,
    price: "",
    currency: "USD",
    stock: "1",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const created = await api.createListing({
        title: form.title,
        description: form.description,
        game: form.game,
        category: form.category,
        price: Number(form.price),
        currency: form.currency.toUpperCase(),
        stock: Number(form.stock),
      });
      router.push(`/listings/${created.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const field =
    "w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 outline-none focus:border-emerald-400/60";

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">Новый товар</h1>
      <p className="text-white/50 text-sm mb-6">
        Вы выставляете товар от имени:{" "}
        <span className="text-emerald-300">{user?.displayName}</span>.
      </p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm text-white/60 mb-1">Название</label>
          <input
            required
            maxLength={140}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            className={field}
            placeholder="напр. 100M WoW Gold — Azralon"
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1">Описание</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className={field}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">Игра</label>
            <input
              required
              value={form.game}
              onChange={(e) => set("game", e.target.value)}
              className={field}
              placeholder="World of Warcraft"
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Категория</label>
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value as Category)}
              className={`${field} text-white`}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#0b0e14]">
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">Цена</label>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Валюта</label>
            <input
              required
              maxLength={3}
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label className="block text-sm text-white/60 mb-1">Кол-во</label>
            <input
              required
              type="number"
              min="1"
              value={form.stock}
              onChange={(e) => set("stock", e.target.value)}
              className={field}
            />
          </div>
        </div>

        {error && <p className="text-red-300 text-sm">{error}</p>}

        <button
          disabled={busy}
          className="rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-semibold px-5 py-2.5 transition"
        >
          {busy ? "Публикуем…" : "Опубликовать товар"}
        </button>
      </form>
    </div>
  );
}
