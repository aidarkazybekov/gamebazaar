"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  api,
  type Order,
  type OrderStatus,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Ожидает оплаты",
  PAID_DEMO: "Оплачено (escrow)",
  DELIVERED: "Доставлено",
  COMPLETED: "Завершено",
  CANCELLED: "Отменено",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: "bg-amber-400/15 text-amber-300",
  PAID_DEMO: "bg-blue-400/15 text-blue-300",
  DELIVERED: "bg-purple-400/15 text-purple-300",
  COMPLETED: "bg-emerald-400/15 text-emerald-300",
  CANCELLED: "bg-red-400/15 text-red-300",
};

// Which actions the buyer vs seller can take, per current status.
function actionsFor(o: Order, role: "buyer" | "seller"): OrderStatus[] {
  switch (o.status) {
    case "PENDING":
      return role === "buyer" ? ["PAID_DEMO", "CANCELLED"] : [];
    case "PAID_DEMO":
      return role === "seller" ? ["DELIVERED"] : ["CANCELLED"];
    case "DELIVERED":
      return role === "buyer" ? ["COMPLETED"] : [];
    default:
      return [];
  }
}

const ACTION_LABELS: Record<OrderStatus, string> = {
  PAID_DEMO: "Оплатить (демо)",
  DELIVERED: "Отметить доставленным",
  COMPLETED: "Подтвердить получение",
  CANCELLED: "Отменить",
  PENDING: "—",
};

function OrdersInner() {
  const highlight = Number(useSearchParams().get("highlight") ?? 0);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviewedIds, setReviewedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // inline review form state
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([api.orders(), api.myReviews()])
      .then(([os, rs]) => {
        setOrders(os);
        setReviewedIds(new Set(rs.map((r) => r.orderId)));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  async function submitReview(orderId: number) {
    setError(null);
    try {
      await api.createReview({
        orderId,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewingId(null);
      setReviewComment("");
      setReviewRating(5);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/orders");
      return;
    }
    load();
  }, [authLoading, user, router]);

  async function advance(o: Order, to: OrderStatus) {
    setError(null);
    try {
      await api.advanceOrder(o.id, to);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (authLoading || loading || !user)
    return <p className="text-white/40">Загрузка…</p>;
  if (error)
    return <p className="text-red-300">Ошибка: {error}</p>;

  // Show orders where current user is buyer or seller.
  const mine = orders.filter(
    (o) => o.buyer.id === user.id || o.listing.seller.id === user.id,
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Мои заказы</h1>
      <p className="text-white/50 text-sm mb-6">
        Заказы, где вы покупатель или продавец. Управление статусом зависит от
        роли.
      </p>

      {mine.length === 0 ? (
        <p className="text-white/40">
          Заказов пока нет.{" "}
          <Link href="/" className="text-emerald-400 hover:underline">
            Перейти в каталог
          </Link>
        </p>
      ) : (
        <div className="space-y-3">
          {mine.map((o) => {
            const role: "buyer" | "seller" =
              o.buyer.id === user.id ? "buyer" : "seller";
            const actions = actionsFor(o, role);
            return (
              <div
                key={o.id}
                className={`rounded-xl border p-4 ${
                  o.id === highlight
                    ? "border-emerald-400/60 bg-emerald-400/[0.06]"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/listings/${o.listing.id}`}
                      className="font-medium hover:text-emerald-300"
                    >
                      {o.listing.title}
                    </Link>
                    <div className="text-xs text-white/40 mt-0.5">
                      #{o.id} · {o.quantity} шт · роль:{" "}
                      {role === "buyer" ? "покупатель" : "продавец"} ·{" "}
                      {role === "buyer"
                        ? `продавец ${o.listing.seller.displayName}`
                        : `покупатель ${o.buyer.displayName}`}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold">
                      {o.totalPrice.toFixed(2)} {o.currency}
                    </div>
                    <span
                      className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[o.status]}`}
                    >
                      {STATUS_LABELS[o.status]}
                    </span>
                  </div>
                </div>

                {actions.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {actions.map((a) => (
                      <button
                        key={a}
                        onClick={() => advance(o, a)}
                        className={`text-sm rounded-lg px-3 py-1.5 font-medium transition ${
                          a === "CANCELLED"
                            ? "bg-red-500/20 text-red-200 hover:bg-red-500/30"
                            : "bg-emerald-500 text-black hover:bg-emerald-400"
                        }`}
                      >
                        {ACTION_LABELS[a]}
                      </button>
                    ))}
                  </div>
                )}

                {role === "buyer" && o.status === "COMPLETED" && (
                  reviewedIds.has(o.id) ? (
                    <p className="text-xs text-emerald-300/80 mt-3">
                      ✓ Вы оставили отзыв на этот заказ
                    </p>
                  ) : reviewingId === o.id ? (
                    <div className="mt-3 rounded-lg border border-white/10 p-3 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-white/60">Оценка:</span>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            onClick={() => setReviewRating(n)}
                            className={`text-lg leading-none ${
                              n <= reviewRating ? "text-amber-400" : "text-white/25"
                            }`}
                            aria-label={`${n} звёзд`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Комментарий (необязательно)"
                        className="w-full bg-white/5 border border-white/15 rounded px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => submitReview(o.id)}
                          className="text-sm rounded-lg px-3 py-1.5 font-medium bg-emerald-500 text-black hover:bg-emerald-400"
                        >
                          Отправить
                        </button>
                        <button
                          onClick={() => setReviewingId(null)}
                          className="text-sm rounded-lg px-3 py-1.5 text-white/60 hover:text-white"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setReviewingId(o.id);
                        setReviewRating(5);
                        setReviewComment("");
                      }}
                      className="text-sm rounded-lg px-3 py-1.5 mt-3 font-medium border border-emerald-400/40 text-emerald-300 hover:bg-emerald-400/10"
                    >
                      Оставить отзыв
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<p className="text-white/40">Загрузка…</p>}>
      <OrdersInner />
    </Suspense>
  );
}
