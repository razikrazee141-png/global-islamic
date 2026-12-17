"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const supabase = createClient();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);

    const identifier = email.trim();
    const loginEmail = identifier.includes("@")
      ? identifier
      : `${identifier}@globalislamic.com`;

    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (signInErr) {
      setError(signInErr.message);
      setLoading(false);
      return;
    }

    window.location.assign("/admin");
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] flex items-center justify-center p-4">
      <div className="w-full max-w-md border border-white/15 bg-[#111111] p-8 sm:p-10 space-y-8">
        <div className="space-y-3 text-center">
          <div className="inline-block bg-[#FFFFFF] px-4 py-2 mx-auto">
            <Image
              src="/images/logo-trimmed.png"
              alt="GLOBAL ISLAMIC"
              width={200}
              height={112}
              className="h-14 w-auto object-contain"
            />
          </div>
          <h1 className="font-editorial text-3xl">Atelier Admin Console</h1>
          <p className="text-xs text-[#888888]">
            Authorized personnel only. Protected by Supabase Auth &amp; RLS.
          </p>
        </div>

        {!configured ? (
          <div className="border border-white/20 bg-[#000000] p-5 text-xs text-[#FFFFFF]/80 space-y-2">
            <p className="font-semibold uppercase tracking-[0.18em]">
              Supabase Connection Required
            </p>
            <p className="text-[#888888] leading-relaxed">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>SUPABASE_SECRET_KEY</code> to <code>.env.local</code>, run
              the SQL migrations in <code>supabase/migrations/</code>, and add
              your user to <code>public.admin_users</code>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="border border-white/40 bg-[#000000] p-3 text-xs">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                Admin Username or Email
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="global-islamic-admin"
                className="w-full border border-white/20 bg-[#000000] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-white/20 bg-[#000000] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#FFFFFF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#FFFFFF] text-[#000000] py-3.5 text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-[#F8F8F8] disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{loading ? "Verifying..." : "Sign In to Console"}</span>
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-white/10">
          <Link
            href="/"
            className="text-[10px] uppercase tracking-[0.22em] text-[#888888] hover:text-[#FFFFFF]"
          >
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
