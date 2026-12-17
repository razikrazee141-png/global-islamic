"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Download,
  FolderTree,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Shield,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn, formatPrice } from "@/lib/utils";
import type {
  Category,
  Coupon,
  CustomArtRequest,
  FrameColorOption,
  FrameSizeOption,
  Order,
  Product,
} from "@/types/database";

type TabId =
  | "analytics"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "coupons"
  | "admins"
  | "reports"
  | "whatsapp";

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

interface CustomerRow {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  created_at: string;
}

interface WhatsAppLogRow {
  id: string;
  order_id: string | null;
  recipient_phone: string;
  template_name: string;
  message_type: string;
  status: string;
  created_at: string;
  payload?: { text?: { body?: string } };
}

export function AdminDashboardClient() {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<TabId>("analytics");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentAdmin, setCurrentAdmin] = useState<AdminUserRow | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomArtRequest[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLogRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  // Product form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodArabic, setProdArabic] = useState("");
  const [prodCatId, setProdCatId] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodComparePrice, setProdComparePrice] = useState("");
  const [prodStock, setProdStock] = useState("10");
  const [prodSku, setProdSku] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodSizes, setProdSizes] = useState<FrameSizeOption[]>([
    { label: "24 × 36 in", dimensions: "60 × 90 cm", priceDelta: 0 },
  ]);
  const [prodColors, setProdColors] = useState<FrameColorOption[]>([
    { name: "Matte Obsidian Black", hex: "#000000" },
  ]);
  const [newSizeLabel, setNewSizeLabel] = useState("");
  const [newSizeDims, setNewSizeDims] = useState("");
  const [newSizeDelta, setNewSizeDelta] = useState("0");
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#000000");
  const [uploadingImages, setUploadingImages] = useState(false);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catTagline, setCatTagline] = useState("");

  // Offline / Manual order form state
  const [manCustomer, setManCustomer] = useState("");
  const [manPhone, setManPhone] = useState("");
  const [manEmail, setManEmail] = useState("");
  const [manSource, setManSource] = useState("offline");
  const [manProductName, setManProductName] = useState("");
  const [manPrice, setManPrice] = useState("");
  const [manQty, setManQty] = useState("1");

  // Coupon form state
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [couponVal, setCouponVal] = useState("10");
  const [couponMin, setCouponMin] = useState("5000");

  // New Admin form state
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("admin");
  const [newAdminPassword, setNewAdminPassword] = useState("");

  // Manual WhatsApp form
  const [waPhone, setWaPhone] = useState("");
  const [waMessage, setWaMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to load admin console");
      }
      setCurrentAdmin(data.currentAdmin);
      setProducts(data.products);
      setCategories(data.categories);
      setOrders(data.orders);
      setCoupons(data.coupons);
      setAdmins(data.admins);
      setCustomRequests(data.customRequests);
      setWhatsappLogs(data.whatsappLogs);
      setCustomers(data.customers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const analytics = useMemo(() => {
    const paidOrConfirmed = orders.filter((o) => o.status !== "cancelled");
    const revenue = paidOrConfirmed.reduce(
      (sum, o) => sum + Number(o.total_amount || 0),
      0
    );
    const onlineCount = orders.filter((o) => o.order_source === "online").length;
    const offlineCount = orders.filter((o) => o.order_source !== "online").length;
    const lowStock = products.filter((p) => p.stock_quantity <= 5);
    const aov =
      paidOrConfirmed.length > 0
        ? Math.round(revenue / paidOrConfirmed.length)
        : 0;
    return {
      revenue,
      totalOrders: orders.length,
      onlineCount,
      offlineCount,
      lowStock,
      aov,
      pendingCustom: customRequests.filter((r) => r.status === "new").length,
    };
  }, [orders, products, customRequests]);

  const handleUploadProductImages = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.urls) {
        setProdImages((prev) => [...prev, ...data.urls]);
      }
    } finally {
      setUploadingImages(false);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName("");
    setProdArabic("");
    setProdCatId("");
    setProdPrice("");
    setProdComparePrice("");
    setProdStock("10");
    setProdSku("");
    setProdDesc("");
    setProdImages([]);
    setProdSizes([
      { label: "24 × 36 in", dimensions: "60 × 90 cm", priceDelta: 0 },
    ]);
    setProdColors([{ name: "Matte Obsidian Black", hex: "#000000" }]);
    setNewSizeLabel("");
    setNewSizeDims("");
    setNewSizeDelta("0");
    setNewColorName("");
    setNewColorHex("#000000");
  };

  const handleEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdArabic(p.arabic_title || "");
    setProdCatId(p.category_id || "");
    setProdPrice(String(p.price));
    setProdComparePrice(p.compare_at_price ? String(p.compare_at_price) : "");
    setProdStock(String(p.stock_quantity));
    setProdSku(p.sku || "");
    setProdDesc(p.description || "");
    setProdImages((p.images || []).map((img) => img.image_url));
    setProdSizes(
      p.frame_sizes && p.frame_sizes.length > 0
        ? p.frame_sizes
        : [{ label: "24 × 36 in", dimensions: "60 × 90 cm", priceDelta: 0 }]
    );
    setProdColors(
      p.frame_colors && p.frame_colors.length > 0
        ? p.frame_colors
        : [{ name: "Matte Obsidian Black", hex: "#000000" }]
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddSizeOption = () => {
    if (!newSizeLabel.trim()) return;
    setProdSizes((prev) => [
      ...prev,
      {
        label: newSizeLabel.trim(),
        dimensions: newSizeDims.trim() || newSizeLabel.trim(),
        priceDelta: Number(newSizeDelta) || 0,
      },
    ]);
    setNewSizeLabel("");
    setNewSizeDims("");
    setNewSizeDelta("0");
  };

  const handleAddColorOption = () => {
    if (!newColorName.trim()) return;
    setProdColors((prev) => [
      ...prev,
      { name: newColorName.trim(), hex: newColorHex || "#000000" },
    ]);
    setNewColorName("");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...(editingProductId ? { id: editingProductId } : {}),
      name: prodName,
      arabic_title: prodArabic,
      category_id: prodCatId || null,
      price: Number(prodPrice),
      compare_at_price: prodComparePrice ? Number(prodComparePrice) : null,
      stock_quantity: Number(prodStock),
      sku: prodSku,
      description: prodDesc,
      frame_sizes: prodSizes,
      frame_colors: prodColors,
      dimensions_summary: prodSizes[0]?.label || "24 × 36 in",
      image_urls:
        prodImages.length > 0
          ? prodImages
          : editingProductId
          ? undefined
          : ["/images/hero-tawakkul-shukr-sabr.jpg"],
    };

    const res = await fetch("/api/admin/products", {
      method: editingProductId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      resetProductForm();
      await loadData();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    await loadData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        editorial_tagline: catTagline,
      }),
    });
    if (res.ok) {
      setCatName("");
      setCatTagline("");
      await loadData();
    }
  };

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: manCustomer,
        customer_phone: manPhone,
        customer_email: manEmail,
        order_source: manSource,
        items: [
          {
            product_name: manProductName,
            unit_price: Number(manPrice),
            quantity: Number(manQty) || 1,
          },
        ],
      }),
    });
    if (res.ok) {
      setManCustomer("");
      setManPhone("");
      setManEmail("");
      setManProductName("");
      setManPrice("");
      await loadData();
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: string,
    trackingNumber?: string
  ) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: orderId,
        status,
        tracking_number: trackingNumber,
        notify_whatsapp: true,
      }),
    });
    await loadData();
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        discount_type: couponType,
        discount_value: Number(couponVal),
        min_order_amount: Number(couponMin),
      }),
    });
    if (res.ok) {
      setCouponCode("");
      await loadData();
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: newAdminName,
        email: newAdminEmail,
        role: newAdminRole,
        password: newAdminPassword,
      }),
    });
    if (res.ok) {
      setNewAdminName("");
      setNewAdminEmail("");
      setNewAdminPassword("");
      await loadData();
    }
  };

  const handleSendManualWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient_phone: waPhone,
        message: waMessage,
      }),
    });
    setWaPhone("");
    setWaMessage("");
    await loadData();
  };

  const handleExportCsv = () => {
    const header = [
      "Order Number",
      "Date",
      "Customer",
      "Phone",
      "Source",
      "Status",
      "Payment",
      "Total",
    ];
    const rows = orders.map((o) => [
      o.order_number,
      new Date(o.created_at).toISOString(),
      o.customer_name,
      o.customer_phone,
      o.order_source,
      o.status,
      o.payment_status,
      o.total_amount,
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `global-islamic-sales-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    window.location.assign("/admin/login");
  };

  const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "products", label: "Products", icon: <Package className="h-4 w-4" /> },
    { id: "categories", label: "Categories", icon: <FolderTree className="h-4 w-4" /> },
    { id: "orders", label: "Orders", icon: <ShoppingCart className="h-4 w-4" /> },
    { id: "customers", label: "Customers", icon: <Users className="h-4 w-4" /> },
    { id: "coupons", label: "Coupons", icon: <Tag className="h-4 w-4" /> },
    { id: "admins", label: "Admins", icon: <Shield className="h-4 w-4" /> },
    { id: "reports", label: "Sales Reports", icon: <Download className="h-4 w-4" /> },
    { id: "whatsapp", label: "WhatsApp", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#000000] text-[#FFFFFF] border-r border-white/15 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-white/15 space-y-2">
            <div className="inline-block bg-[#FFFFFF] px-3 py-1.5">
              <Image
                src="/images/logo-trimmed.png"
                alt="GLOBAL ISLAMIC"
                width={180}
                height={100}
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#888888]">
              Atelier Admin
            </p>
          </div>
          <nav className="p-3 flex lg:flex-col overflow-x-auto gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-[11px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap text-left",
                  tab === t.id
                    ? "bg-[#FFFFFF] text-[#000000] font-semibold"
                    : "text-[#FFFFFF]/75 hover:text-[#FFFFFF] hover:bg-[#111111]"
                )}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5 border-t border-white/15 space-y-3 hidden lg:block">
          {currentAdmin && (
            <div className="text-xs">
              <p className="font-medium">{currentAdmin.full_name}</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                {currentAdmin.role}
              </p>
            </div>
          )}
          <div className="flex items-center justify-between pt-2">
            <Link
              href="/"
              className="text-[10px] uppercase tracking-[0.2em] text-[#888888] hover:text-[#FFFFFF]"
            >
              Storefront →
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FFFFFF] hover:text-[#888888]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 bg-[#F8F8F8] overflow-y-auto">
        {loading ? (
          <p className="text-xs uppercase tracking-[0.26em] text-[#888888]">
            Loading Atelier Console...
          </p>
        ) : error ? (
          <div className="border border-[#000000] bg-[#FFFFFF] p-8 max-w-xl space-y-4">
            <h1 className="font-editorial text-2xl">Console Notice</h1>
            <p className="text-xs text-[#111111]/80">{error}</p>
            <Link
              href="/admin/login"
              className="inline-block bg-[#000000] text-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.2em]"
            >
              Admin Sign In
            </Link>
          </div>
        ) : (
          <div className="max-w-6xl space-y-8">
            {/* ANALYTICS */}
            {tab === "analytics" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl sm:text-4xl">
                  Atelier Analytics
                </h1>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Gross Revenue
                    </p>
                    <p className="font-editorial text-3xl mt-2">
                      {formatPrice(analytics.revenue)}
                    </p>
                  </div>
                  <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Total Orders
                    </p>
                    <p className="font-editorial text-3xl mt-2">
                      {analytics.totalOrders}
                    </p>
                    <p className="text-[11px] text-[#888888] mt-1">
                      {analytics.onlineCount} Online · {analytics.offlineCount}{" "}
                      Offline
                    </p>
                  </div>
                  <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Average Order Value
                    </p>
                    <p className="font-editorial text-3xl mt-2">
                      {formatPrice(analytics.aov)}
                    </p>
                  </div>
                  <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Custom Commissions
                    </p>
                    <p className="font-editorial text-3xl mt-2">
                      {customRequests.length}
                    </p>
                    <p className="text-[11px] text-[#888888] mt-1">
                      {analytics.pendingCustom} awaiting proof
                    </p>
                  </div>
                </div>

                {analytics.lowStock.length > 0 && (
                  <div className="border border-[#000000] bg-[#FFFFFF] p-6 space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Low Inventory Alerts
                    </p>
                    <ul className="divide-y divide-[#E5E5E5] text-xs">
                      {analytics.lowStock.map((p) => (
                        <li
                          key={p.id}
                          className="py-2 flex items-center justify-between"
                        >
                          <span>{p.name}</span>
                          <span className="font-semibold">
                            {p.stock_quantity} left
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS */}
            {tab === "products" && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <h1 className="font-editorial text-3xl">
                    Products &amp; Variants
                  </h1>
                  {editingProductId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="inline-flex items-center gap-1.5 border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] uppercase tracking-[0.2em]"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Cancel Edit</span>
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleSaveProduct}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <p className="sm:col-span-3 text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                    {editingProductId
                      ? "Editing Selected Artwork Edition"
                      : "Create New Artwork Edition"}
                  </p>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Product Name *"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={prodArabic}
                    onChange={(e) => setProdArabic(e.target.value)}
                    placeholder="Arabic Title (e.g. آيَةُ الْكُرْسِيّ)"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs bg-[#FFFFFF]"
                  >
                    <option value="">Select Collection</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="Selling Price (INR) *"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="number"
                    value={prodComparePrice}
                    onChange={(e) => setProdComparePrice(e.target.value)}
                    placeholder="Original Price (Optional discount)"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="Stock Quantity"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    placeholder="SKU (e.g. GI-AK-009)"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <label className="sm:col-span-2 border border-dashed border-[#000000] px-4 py-2.5 text-xs flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImages
                        ? "Uploading to Supabase Storage..."
                        : `Upload Multiple Product Images (${prodImages.length} staged)`}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleUploadProductImages}
                      className="hidden"
                    />
                  </label>
                  <textarea
                    rows={2}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Editorial description..."
                    className="sm:col-span-3 border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />

                  {/* Frame Sizes Manager */}
                  <div className="sm:col-span-3 border border-[#E5E5E5] p-4 space-y-3 bg-[#F8F8F8]">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Frame Size Options ({prodSizes.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {prodSizes.map((sz, idx) => (
                        <span
                          key={`${sz.label}-${idx}`}
                          className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E5E5E5] px-3 py-1.5 text-xs"
                        >
                          <span>
                            {sz.label} ({sz.dimensions})
                            {sz.priceDelta > 0 ? ` +₹${sz.priceDelta}` : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setProdSizes((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove size"
                            className="text-[#888888] hover:text-[#000000]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newSizeLabel}
                        onChange={(e) => setNewSizeLabel(e.target.value)}
                        placeholder="Size Label (e.g. 32 × 48 in)"
                        className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newSizeDims}
                        onChange={(e) => setNewSizeDims(e.target.value)}
                        placeholder="Dimensions (e.g. 80 × 120 cm)"
                        className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        value={newSizeDelta}
                        onChange={(e) => setNewSizeDelta(e.target.value)}
                        placeholder="Extra Price (INR)"
                        className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddSizeOption}
                        className="border border-[#000000] bg-[#FFFFFF] px-3 py-2 text-[10px] uppercase tracking-[0.18em] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors"
                      >
                        + Add Size
                      </button>
                    </div>
                  </div>

                  {/* Frame Colors Manager */}
                  <div className="sm:col-span-3 border border-[#E5E5E5] p-4 space-y-3 bg-[#F8F8F8]">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Frame Color Options ({prodColors.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {prodColors.map((col, idx) => (
                        <span
                          key={`${col.name}-${idx}`}
                          className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#E5E5E5] px-3 py-1.5 text-xs"
                        >
                          <span
                            className="inline-block h-3.5 w-3.5 border border-black/20"
                            style={{ backgroundColor: col.hex }}
                          />
                          <span>{col.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setProdColors((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove color"
                            className="text-[#888888] hover:text-[#000000]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="Color Name (e.g. Warm Walnut)"
                        className="sm:col-span-2 border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-xs"
                      />
                      <label className="flex items-center gap-2 border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-1.5 text-xs">
                        <input
                          type="color"
                          value={newColorHex}
                          onChange={(e) => setNewColorHex(e.target.value)}
                          className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="text-[11px] uppercase">{newColorHex}</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleAddColorOption}
                        className="border border-[#000000] bg-[#FFFFFF] px-3 py-2.5 text-[10px] uppercase tracking-[0.18em] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors"
                      >
                        + Add Color
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="sm:col-span-3 bg-[#000000] text-[#FFFFFF] py-3 text-[11px] uppercase tracking-[0.22em] flex items-center justify-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {editingProductId
                        ? "Save Artwork Changes"
                        : "Add Artwork Edition"}
                    </span>
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{p.name}</p>
                        <p className="text-[#888888]">
                          {p.sku || "No SKU"} · Stock: {p.stock_quantity} ·{" "}
                          {formatPrice(p.price)} ·{" "}
                          {(p.frame_sizes ?? []).length} sizes ·{" "}
                          {(p.frame_colors ?? []).length} colors
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditProduct(p)}
                          aria-label="Edit product"
                          className="inline-flex items-center gap-1.5 border border-[#E5E5E5] px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] hover:border-[#000000]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label="Delete product"
                          className="p-2 text-[#888888] hover:text-[#000000]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CATEGORIES */}
            {tab === "categories" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl">Collections &amp; Categories</h1>
                <form
                  onSubmit={handleCreateCategory}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Collection Name *"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={catTagline}
                    onChange={(e) => setCatTagline(e.target.value)}
                    placeholder="Editorial Tagline"
                    className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="bg-[#000000] text-[#FFFFFF] py-2.5 text-[11px] uppercase tracking-[0.2em]"
                  >
                    Create Collection
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-medium text-sm">{c.name}</p>
                        <p className="text-[#888888]">/{c.slug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/categories?id=${c.id}`, {
                            method: "DELETE",
                          });
                          loadData();
                        }}
                        className="text-[#888888] hover:text-[#000000]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS (ONLINE + OFFLINE MANUAL) */}
            {tab === "orders" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl">
                  Orders (Online &amp; Offline)
                </h1>

                <form
                  onSubmit={handleCreateManualOrder}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-4"
                >
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                    Create Offline / Manual Showroom Order (Auto-Generates Unique Order ID)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={manCustomer}
                      onChange={(e) => setManCustomer(e.target.value)}
                      placeholder="Customer Name *"
                      className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="tel"
                      required
                      value={manPhone}
                      onChange={(e) => setManPhone(e.target.value)}
                      placeholder="WhatsApp Phone *"
                      className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                    <select
                      value={manSource}
                      onChange={(e) => setManSource(e.target.value)}
                      className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs bg-[#FFFFFF]"
                    >
                      <option value="offline">Offline / Manual</option>
                      <option value="whatsapp">WhatsApp Concierge</option>
                      <option value="showroom">Atelier Showroom</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={manProductName}
                      onChange={(e) => setManProductName(e.target.value)}
                      placeholder="Artwork / Custom Frame Description *"
                      className="sm:col-span-2 border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={manPrice}
                      onChange={(e) => setManPrice(e.target.value)}
                      placeholder="Unit Price (INR) *"
                      className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#000000] text-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.2em]"
                  >
                    Generate Order ID &amp; Register
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-sm">
                          {order.order_number}{" "}
                          <span className="text-[10px] uppercase tracking-[0.18em] border border-[#E5E5E5] px-2 py-0.5 ml-2">
                            {order.order_source}
                          </span>
                        </p>
                        <p className="text-[#888888]">
                          {order.customer_name} · {order.customer_phone} ·{" "}
                          {formatPrice(order.total_amount)} ({order.payment_status})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value)
                          }
                          className="border border-[#E5E5E5] px-3 py-2 text-xs bg-[#FFFFFF]"
                        >
                          <option value="pending">pending</option>
                          <option value="confirmed">confirmed</option>
                          <option value="in_production">in_production</option>
                          <option value="shipped">shipped</option>
                          <option value="delivered">delivered</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {tab === "customers" && (
              <div className="space-y-6">
                <h1 className="font-editorial text-3xl">Collector Directory</h1>
                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {customers.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex justify-between text-xs"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {c.full_name || "Registered Collector"}
                        </p>
                        <p className="text-[#888888]">
                          {c.email} {c.phone ? `· ${c.phone}` : ""}
                        </p>
                      </div>
                      <span className="text-[#888888]">
                        {new Date(c.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COUPONS */}
            {tab === "coupons" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl">Privilege Coupons</h1>
                <form
                  onSubmit={handleCreateCoupon}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 grid grid-cols-1 sm:grid-cols-5 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="CODE (e.g. EID15)"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs uppercase"
                  />
                  <select
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as "percentage" | "fixed")
                    }
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs bg-[#FFFFFF]"
                  >
                    <option value="percentage">Percentage %</option>
                    <option value="fixed">Fixed INR</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={couponVal}
                    onChange={(e) => setCouponVal(e.target.value)}
                    placeholder="Value"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs"
                  />
                  <input
                    type="number"
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                    placeholder="Min Spend"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="bg-[#000000] text-[#FFFFFF] text-[10px] uppercase tracking-[0.2em]"
                  >
                    Create Coupon
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {coupons.map((cp) => (
                    <div
                      key={cp.id}
                      className="p-4 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-sm">{cp.code}</p>
                        <p className="text-[#888888]">
                          {cp.discount_type === "percentage"
                            ? `${cp.discount_value}% off`
                            : `${formatPrice(cp.discount_value)} off`}{" "}
                          · Min {formatPrice(cp.min_order_amount)} · Used{" "}
                          {cp.used_count} times
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/admin/coupons", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: cp.id,
                              is_active: !cp.is_active,
                            }),
                          });
                          loadData();
                        }}
                        className="border border-[#000000] px-3 py-1.5 text-[10px] uppercase tracking-[0.18em]"
                      >
                        {cp.is_active ? "Active" : "Paused"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MULTIPLE ADMINS */}
            {tab === "admins" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl">Admin Accounts</h1>
                <form
                  onSubmit={handleCreateAdmin}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Full Name"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Admin Email"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs"
                  />
                  <select
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs bg-[#FFFFFF]"
                  >
                    <option value="admin">admin</option>
                    <option value="editor">editor</option>
                    <option value="support">support</option>
                    <option value="super_admin">super_admin</option>
                  </select>
                  <input
                    type="password"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="Initial Password (new user)"
                    className="border border-[#E5E5E5] px-3 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-4 bg-[#000000] text-[#FFFFFF] py-3 text-[11px] uppercase tracking-[0.2em]"
                  >
                    Add / Grant Admin Access
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {admins.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-medium text-sm">{a.full_name}</p>
                        <p className="text-[#888888]">
                          {a.email} · {a.role}
                        </p>
                      </div>
                      <span className="border border-[#E5E5E5] px-3 py-1 text-[10px] uppercase tracking-[0.18em]">
                        {a.is_active ? "Active" : "Suspended"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SALES REPORTS */}
            {tab === "reports" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="font-editorial text-3xl">Sales Reports</h1>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 bg-[#000000] text-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.2em]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export CSV Ledger</span>
                  </button>
                </div>
                <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
                  <div>
                    <p className="text-[#888888] uppercase tracking-[0.2em]">
                      Online Revenue
                    </p>
                    <p className="font-editorial text-2xl mt-1">
                      {formatPrice(
                        orders
                          .filter((o) => o.order_source === "online")
                          .reduce((s, o) => s + Number(o.total_amount), 0)
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#888888] uppercase tracking-[0.2em]">
                      Offline &amp; Showroom Revenue
                    </p>
                    <p className="font-editorial text-2xl mt-1">
                      {formatPrice(
                        orders
                          .filter((o) => o.order_source !== "online")
                          .reduce((s, o) => s + Number(o.total_amount), 0)
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#888888] uppercase tracking-[0.2em]">
                      Completed Deliveries
                    </p>
                    <p className="font-editorial text-2xl mt-1">
                      {orders.filter((o) => o.status === "delivered").length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* WHATSAPP */}
            {tab === "whatsapp" && (
              <div className="space-y-8">
                <h1 className="font-editorial text-3xl">
                  WhatsApp Cloud API Notifications
                </h1>
                <form
                  onSubmit={handleSendManualWhatsApp}
                  className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-4"
                >
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                    Dispatch Direct WhatsApp Update
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="tel"
                      required
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      placeholder="Recipient Phone (+91...)"
                      className="border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={waMessage}
                      onChange={(e) => setWaMessage(e.target.value)}
                      placeholder="Concierge message..."
                      className="sm:col-span-2 border border-[#E5E5E5] px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#000000] text-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.2em]"
                  >
                    Send via Meta Cloud API
                  </button>
                </form>

                <div className="border border-[#E5E5E5] bg-[#FFFFFF] divide-y divide-[#E5E5E5]">
                  {whatsappLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <p className="font-medium">
                          {log.recipient_phone} · {log.template_name}
                        </p>
                        <p className="text-[#888888] mt-1">
                          {log.payload?.text?.body || log.message_type}
                        </p>
                      </div>
                      <span className="border border-[#E5E5E5] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]">
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
