"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <header className="border-b border-white/10 sticky top-0 z-10 bg-[#0b0e14]/90 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link href="/" className="font-bold text-lg tracking-tight">
          <span className="text-emerald-400">Game</span>Bazaar
        </Link>
        <nav className="flex items-center gap-4 text-sm text-white/70">
          <Link href="/" className="hover:text-white">
            Каталог
          </Link>
          <Link href="/sell" className="hover:text-white">
            Продать
          </Link>
          <Link href="/orders" className="hover:text-white">
            Заказы
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="text-white/60">
                {user.displayName}
                {user.salesCount > 0 && (
                  <span className="text-amber-400"> · ★ {user.rating.toFixed(1)}</span>
                )}
              </span>
              <button
                onClick={handleLogout}
                className="rounded border border-white/15 px-3 py-1 hover:bg-white/5"
              >
                Выйти
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-medium px-4 py-1.5"
            >
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
