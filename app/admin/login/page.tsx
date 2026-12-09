"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (result.error || !result.data.user) {
        setError("Invalid email or password.");
        return;
      }

      const { data, error: roleError } = await supabase
        .from("wat_admin_users")
        .select("role,active")
        .eq("user_id", result.data.user.id)
        .single();

      if (
        roleError ||
        !data?.active ||
        data.role !== "OWNER"
      ) {
        await supabase.auth.signOut();
        setError("Owner access is not authorized.");
        return;
      }

      router.push("/admin/inventory");
      router.refresh();

    } catch {
      setError("Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black p-6 text-white">
      <form
        onSubmit={login}
        className="w-full max-w-md space-y-5 rounded-xl border border-zinc-700 bg-zinc-900 p-8"
      >
        <h1 className="text-3xl font-bold">
          Wangsa Auto Trading
        </h1>

        <h2 className="text-xl">
          Owner Login
        </h2>

        <label className="block">
          Email
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          />
        </label>

        <label className="block">
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="mt-2 w-full rounded bg-zinc-800 p-3"
          />
        </label>

        {error && (
          <p role="alert" className="text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-green-600 p-3 font-bold disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
