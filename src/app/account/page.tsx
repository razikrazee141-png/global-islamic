"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { Address, Order } from "@/types/database";
import { LogOut, MapPin, Package, Plus, Trash2, User } from "lucide-react";

export default function AccountPage() {
  const supabase = createClient();
  const configured = isSupabaseConfigured();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrCountry, setAddrCountry] = useState("India");

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email });
        const [ordersRes, addrRes] = await Promise.all([
          supabase
            .from("orders")
            .select("*, items:order_items(*)")
            .order("created_at", { ascending: false }),
          supabase
            .from("addresses")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);
        if (ordersRes.data) setOrders(ordersRes.data as Order[]);
        if (addrRes.data) setAddresses(addrRes.data as Address[]);
      }
      setLoading(false);
    });
  }, [supabase]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthMessage(null);

    if (mode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      if (data.user) {
        window.location.reload();
      }
    } else {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
        }),
      });
      const regData = await res.json();

      if (!res.ok) {
        setAuthMessage(regData.error || "Unable to create account.");
        return;
      }

      const { data: signInData, error: signInErr } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInErr) {
        setAuthMessage(signInErr.message);
        return;
      }

      if (signInData.user) {
        window.location.reload();
      }
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) return;
    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: user.id,
        label: addrLabel,
        full_name: addrName,
        phone: addrPhone,
        line1: addrLine1,
        city: addrCity,
        state: addrState,
        postal_code: addrPostal,
        country: addrCountry,
      })
      .select("*")
      .single();

    if (!error && data) {
      setAddresses((prev) => [data as Address, ...prev]);
      setAddrName("");
      setAddrPhone("");
      setAddrLine1("");
      setAddrCity("");
      setAddrState("");
      setAddrPostal("");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!supabase) return;
    await supabase.from("addresses").delete().eq("id", id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#000000] min-h-[75vh]">
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              Collector Registry
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl mt-2">
              My Account
            </h1>
          </div>
          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 border border-[#000000] px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors w-fit"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14">
        {!configured ? (
          <div className="border border-[#E5E5E5] bg-[#F8F8F8] p-8 max-w-xl">
            <h2 className="font-editorial text-2xl mb-3">
              Connect Your Supabase Project URL
            </h2>
            <p className="text-xs sm:text-sm text-[#888888] leading-relaxed">
              Your Supabase publishable key is configured in <code>.env.local</code>.
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> to enable live collector
              authentication, saved addresses, and order history.
            </p>
          </div>
        ) : loading ? (
          <p className="text-xs uppercase tracking-[0.24em] text-[#888888]">
            Loading Collector Profile...
          </p>
        ) : !user ? (
          <div className="max-w-md mx-auto border border-[#E5E5E5] p-8 sm:p-10 space-y-6">
            <div className="flex border-b border-[#E5E5E5]">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`flex-1 pb-3 text-[11px] uppercase tracking-[0.22em] ${
                  mode === "signin"
                    ? "border-b-2 border-[#000000] font-semibold"
                    : "text-[#888888]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`flex-1 pb-3 text-[11px] uppercase tracking-[0.22em] ${
                  mode === "signup"
                    ? "border-b-2 border-[#000000] font-semibold"
                    : "text-[#888888]"
                }`}
              >
                Create Account
              </button>
            </div>

            {authMessage && (
              <p className="text-xs border border-[#000000] bg-[#F8F8F8] p-3">
                {authMessage}
              </p>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {mode === "signup" && (
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full bg-[#000000] text-[#FFFFFF] py-3.5 text-[11px] uppercase tracking-[0.22em]"
              >
                {mode === "signin" ? "Enter Collector Account" : "Register"}
              </button>
            </form>

            <div className="pt-4 border-t border-[#E5E5E5] text-center">
              <Link
                href="/track-order"
                className="text-[11px] uppercase tracking-[0.2em] text-[#888888] hover:text-[#000000]"
              >
                Track Guest Order →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Orders */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 border-b border-[#E5E5E5] pb-4">
                <Package className="h-4 w-4" />
                <h2 className="font-editorial text-2xl">
                  Order History ({orders.length})
                </h2>
              </div>

              {orders.length === 0 ? (
                <div className="border border-[#E5E5E5] bg-[#F8F8F8] p-8 text-xs text-[#888888]">
                  No recorded orders yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-[#E5E5E5] p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          {order.order_number}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] bg-[#000000] text-[#FFFFFF] px-2.5 py-1">
                          {order.status.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs text-[#888888]">
                        Placed {new Date(order.created_at).toLocaleDateString()} ·{" "}
                        {formatPrice(order.total_amount)}
                      </p>
                      {order.tracking_number && (
                        <p className="text-xs">
                          Tracking: <strong>{order.tracking_number}</strong>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Addresses & Profile */}
            <div className="lg:col-span-5 space-y-8">
              <div className="border border-[#E5E5E5] p-6 space-y-2 bg-[#F8F8F8]">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#888888]">
                  <User className="h-3.5 w-3.5" />
                  <span>Signed In</span>
                </div>
                <p className="text-sm font-medium">{user.email}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3">
                  <MapPin className="h-4 w-4" />
                  <h2 className="font-editorial text-2xl">Saved Addresses</h2>
                </div>

                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="border border-[#E5E5E5] p-4 flex items-start justify-between gap-4"
                  >
                    <div className="text-xs space-y-1">
                      <p className="uppercase tracking-[0.18em] font-semibold">
                        {addr.label}
                      </p>
                      <p>{addr.full_name} · {addr.phone}</p>
                      <p className="text-[#888888]">
                        {addr.line1}, {addr.city}, {addr.state}{" "}
                        {addr.postal_code}, {addr.country}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#888888] hover:text-[#000000]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <form
                  onSubmit={handleAddAddress}
                  className="border border-[#E5E5E5] p-5 space-y-3 bg-[#F8F8F8]"
                >
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888] flex items-center gap-1.5">
                    <Plus className="h-3 w-3" />
                    <span>Add New Address</span>
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Studio)"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                      placeholder="Recipient Name"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="tel"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Phone"
                      className="col-span-2 border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrLine1}
                      onChange={(e) => setAddrLine1(e.target.value)}
                      placeholder="Street Address"
                      className="col-span-2 border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      placeholder="State"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrPostal}
                      onChange={(e) => setAddrPostal(e.target.value)}
                      placeholder="Postal Code"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={addrCountry}
                      onChange={(e) => setAddrCountry(e.target.value)}
                      placeholder="Country"
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#000000] text-[#FFFFFF] py-2.5 text-[10px] uppercase tracking-[0.22em]"
                  >
                    Save Address
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
