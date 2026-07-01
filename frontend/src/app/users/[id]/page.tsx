"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, type Listing, type Review, type User } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";

export default function SellerProfilePage() {
  const id = Number(useParams<{ id: string }>().id);
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([api.user(id), api.userListings(id), api.userReviews(id)])
      .then(([u, l, r]) => {
        setUser(u);
        setListings(l);
        setReviews(r);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-300">Ошибка: {error}</p>;
  if (!user) return <p className="text-white/40">Загрузка…</p>;

  return (
    <div>
      <Link href="/" className="text-sm text-white/50 hover:text-white">
        ← назад к каталогу
      </Link>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-emerald-400/15 text-emerald-300 grid place-items-center text-2xl font-bold">
          {user.displayName.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user.displayName}</h1>
          <div className="text-sm text-white/60 flex gap-4 mt-1">
            <span className="text-amber-400">★ {user.rating.toFixed(1)}</span>
            <span>{user.reviewCount} отзывов</span>
            <span>{user.salesCount} продаж</span>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-3">
          Товары {listings.length > 0 && `(${listings.length})`}
        </h2>
        {listings.length === 0 ? (
          <p className="text-white/40 text-sm">Нет активных товаров.</p>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold mb-3">
          Отзывы {reviews.length > 0 && `(${reviews.length})`}
        </h2>
        {reviews.length === 0 ? (
          <p className="text-white/40 text-sm">
            Пока нет отзывов от покупателей.
          </p>
        ) : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{r.reviewer.displayName}</span>
                  <span className="text-amber-400 text-sm">
                    {"★".repeat(r.rating)}
                    <span className="text-white/20">
                      {"★".repeat(5 - r.rating)}
                    </span>
                  </span>
                </div>
                {r.comment && (
                  <p className="text-white/70 text-sm mt-1">{r.comment}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
