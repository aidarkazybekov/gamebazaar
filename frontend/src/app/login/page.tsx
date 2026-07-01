"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";

function LoginInner() {
  const { login, register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    displayName: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") {
        await login(form.username, form.password);
      } else {
        await register({
          username: form.username,
          email: form.email,
          displayName: form.displayName,
          password: form.password,
        });
      }
      router.push(next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const field =
    "w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2 outline-none focus:border-emerald-400/60";

  return (
    <div className="max-w-sm mx-auto mt-6">
      <div className="flex rounded-lg border border-white/10 overflow-hidden mb-6 text-sm">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`flex-1 py-2 font-medium transition ${
              mode === m
                ? "bg-emerald-500 text-black"
                : "bg-transparent text-white/60 hover:text-white"
            }`}
          >
            {m === "login" ? "Вход" : "Регистрация"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="space-y-3">
        <input
          required
          value={form.username}
          onChange={(e) => set("username", e.target.value)}
          placeholder="Логин"
          className={field}
        />

        {mode === "register" && (
          <>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="Email"
              className={field}
            />
            <input
              required
              value={form.displayName}
              onChange={(e) => set("displayName", e.target.value)}
              placeholder="Отображаемое имя"
              className={field}
            />
          </>
        )}

        <input
          required
          type="password"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          placeholder="Пароль"
          className={field}
        />

        {error && <p className="text-red-300 text-sm">{error}</p>}

        <button
          disabled={busy}
          className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-semibold py-2.5 transition"
        >
          {busy
            ? "…"
            : mode === "login"
              ? "Войти"
              : "Зарегистрироваться"}
        </button>
      </form>

      {mode === "login" && (
        <p className="text-xs text-white/40 mt-4 text-center">
          Демо-аккаунты: <code>alice</code>, <code>bob</code>, <code>carol</code>,{" "}
          <code>dan</code> — пароль <code>password</code>.
        </p>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-white/40">Загрузка…</p>}>
      <LoginInner />
    </Suspense>
  );
}
