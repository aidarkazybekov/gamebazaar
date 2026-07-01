"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api, CATEGORY_LABELS, type Listing } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .listing(id)
      .then(setListing)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error && !listing) {
    return <p className="text-red-300">Ошибка: {error}</p>;
  }
  if (!listing) {
    return <p className="text-white/40">Загрузка…</p>;
  }

  const isOwn = user?.id === listing.seller.id;
  const total = (listing.price * qty).toFixed(2);

  async function buy() {
    if (!user) {
      router.push(`/login?next=/listings/${id}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const order = await api.createOrder({
        listingId: listing!.id,
        quantity: qty,
      });
      router.push(`/orders?highlight=${order.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Link href="/" className="text-sm text-white/50 hover:text-white">
        ← назад к каталогу
      </Link>

      <div className="mt-4 grid md:grid-cols-[1fr_280px] gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-300">
              {CATEGORY_LABELS[listing.category]}
            </span>
            <span className="text-xs text-white/40">{listing.game}</span>
          </div>
          <h1 className="text-2xl font-bold mb-3">{listing.title}</h1>
          <p className="text-white/70 whitespace-pre-wrap">
            {listing.description || "Без описания."}
          </p>

          <div className="mt-6 rounded-lg border border-white/10 p-4 text-sm">
            <div className="font-medium mb-1">Продавец</div>
            <div className="flex items-center justify-between">
              <Link
                href={`/users/${listing.seller.id}`}
                className="text-emerald-300 hover:underline"
              >
                {listing.seller.displayName}
              </Link>
              <span className="text-white/60">
                <span className="text-amber-400">
                  ★ {listing.seller.rating.toFixed(1)}
                </span>{" "}
                · {listing.seller.reviewCount} отзывов
              </span>
            </div>
          </div>
        </div>

        <aside className="rounded-xl border border-white/10 bg-white/[0.03] p-4 h-fit">
          <div className="text-2xl font-bold text-emerald-400">
            {listing.price.toFixed(2)} {listing.currency}
          </div>
          <div className="text-xs text-white/40 mb-4">
            в наличии: {listing.stock}
          </div>

          <label className="block text-sm text-white/60 mb-1">Количество</label>
          <input
            type="number"
            min={1}
            max={listing.stock}
            value={qty}
            onChange={(e) =>
              setQty(Math.max(1, Math.min(listing.stock, Number(e.target.value))))
            }
            className="w-full bg-white/5 border border-white/15 rounded px-3 py-2 mb-3"
          />

          <div className="flex justify-between text-sm mb-4">
            <span className="text-white/60">Итого</span>
            <span className="font-semibold">
              {total} {listing.currency}
            </span>
          </div>

          {error && (
            <p className="text-red-300 text-sm mb-3">{error}</p>
          )}

          <button
            disabled={isOwn || busy || listing.stock < 1}
            onClick={buy}
            className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-2.5 transition"
          >
            {listing.stock < 1
              ? "Нет в наличии"
              : isOwn
                ? "Это ваш товар"
                : busy
                  ? "Оформляем…"
                  : !user
                    ? "Войти и купить"
                    : "Купить (демо)"}
          </button>
          <p className="text-[11px] text-white/40 mt-2 text-center">
            Демо-режим: оплата симулируется, деньги не списываются.
          </p>
        </aside>
      </div>
    </div>
  );
}
