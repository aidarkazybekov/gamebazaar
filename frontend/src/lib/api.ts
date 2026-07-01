// Typed client for the gamebazaar backend (demo).

const BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8080/api";

export type Category = "CURRENCY" | "ACCOUNT" | "ITEM" | "BOOSTING" | "TOPUP";

export const CATEGORY_LABELS: Record<Category, string> = {
  CURRENCY: "Игровая валюта",
  ACCOUNT: "Аккаунты",
  ITEM: "Предметы",
  BOOSTING: "Бустинг",
  TOPUP: "Пополнения",
};

export type OrderStatus =
  | "PENDING"
  | "PAID_DEMO"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED";

export interface User {
  id: number;
  username: string;
  displayName: string;
  rating: number;
  reviewCount: number;
  salesCount: number;
}

export interface Review {
  id: number;
  orderId: number;
  reviewer: User;
  sellerId: number;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface Listing {
  id: number;
  title: string;
  description: string;
  game: string;
  category: Category;
  price: number;
  currency: string;
  stock: number;
  seller: User;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Order {
  id: number;
  listing: Listing;
  buyer: User;
  quantity: number;
  totalPrice: number;
  currency: string;
  status: OrderStatus;
  createdAt: string;
}

export const TOKEN_KEY = "gb.token";

function authHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authHeader(),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.message ?? message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  // 204 / empty
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const api = {
  listings(params?: { q?: string; game?: string; category?: Category }) {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.game) qs.set("game", params.game);
    if (params?.category) qs.set("category", params.category);
    const s = qs.toString();
    return req<Listing[]>(`/listings${s ? `?${s}` : ""}`);
  },
  listing(id: number) {
    return req<Listing>(`/listings/${id}`);
  },
  createListing(body: {
    title: string;
    description: string;
    game: string;
    category: Category;
    price: number;
    currency: string;
    stock: number;
  }) {
    return req<Listing>(`/listings`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  users() {
    return req<User[]>(`/users`);
  },
  user(id: number) {
    return req<User>(`/users/${id}`);
  },
  userListings(id: number) {
    return req<Listing[]>(`/users/${id}/listings`);
  },
  userReviews(id: number) {
    return req<Review[]>(`/users/${id}/reviews`);
  },
  createReview(body: { orderId: number; rating: number; comment: string }) {
    return req<Review>(`/reviews`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  myReviews() {
    return req<Review[]>(`/reviews/mine`);
  },
  orders() {
    return req<Order[]>(`/orders`);
  },
  createOrder(body: { listingId: number; quantity: number }) {
    return req<Order>(`/orders`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  // --- auth ---
  register(body: {
    username: string;
    email: string;
    displayName: string;
    password: string;
  }) {
    return req<AuthResponse>(`/auth/register`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  login(body: { username: string; password: string }) {
    return req<AuthResponse>(`/auth/login`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  me() {
    return req<User>(`/auth/me`);
  },
  advanceOrder(id: number, to: OrderStatus) {
    return req<Order>(`/orders/${id}/status?to=${to}`, { method: "PATCH" });
  },
};
