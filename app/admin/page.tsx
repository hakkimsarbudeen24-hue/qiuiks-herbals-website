"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/Lib/supabase";

type Category = { id: string; name: string };
type Product = { id: string; category_id: string | null; name: string; slug: string; description: string | null; price: number; compare_price: number | null; size: string | null; image_url: string | null; is_active: boolean; stock_quantity: number | null };
type Settings = { courier_fee: number; free_courier_threshold: number };
const blank = { name: "", category_id: "", description: "", price: "", compare_price: "", size: "", stock_quantity: "0", image_url: "", is_active: true };

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [products, setProducts] = useState<Product[]>([]); const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(blank); const [editing, setEditing] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null); const [settings, setSettings] = useState<Settings>({ courier_fee: 60, free_courier_threshold: 0 });
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
const [orderSearch, setOrderSearch] = useState("");
const [orderFilter, setOrderFilter] = useState("all");
const [ordersLoading, setOrdersLoading] = useState(false);
const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      setSession(next);
    });
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session && !recoveryMode) void verifyAdmin(); }, [session, recoveryMode]);

  async function verifyAdmin() {
    if (!supabase || !session?.user?.id) return;
    const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
    if (error || !data) { setMessage("இந்த account-க்கு admin permission இல்லை. Supabase admin_users table-ஐ சரிபார்க்கவும்."); await supabase.auth.signOut(); return; }
    await Promise.all([
  loadData(),
  loadOrders()
]);
  }
 

async function manageOrder(
  orderId: string,
  action: "mark_paid" | "confirm"
) {
  if (!supabase || busy) return;

  let paymentReference: string | null = null;

  if (action === "mark_paid") {
    paymentReference = window.prompt(
      "Enter verified UPI payment reference:"
    );

    if (!paymentReference?.trim()) return;

    if (!window.confirm(
      "Have you verified the payment in your bank account?"
    )) return;
  }

  if (action === "confirm") {
    if (!window.confirm(
      "Confirm this order and deduct product stock?"
    )) return;
  }

  setBusy(true);
  setOrdersError("");

  try {
    const { data, error } = await supabase.rpc(
      "manage_website_order",
      {
        p_order_id: orderId,
        p_action: action,
        p_payment_reference: paymentReference
      }
    );

    if (error) throw error;

    if (!data?.success) {
      throw new Error("Order update failed.");
    }

    setMessage(
      action === "mark_paid"
        ? "Payment recorded successfully."
        : "Order confirmed and stock updated."
    );

    await Promise.all([
      loadOrders(),
      loadData()
    ]);

  } catch (error: any) {
    setOrdersError(
      error?.message || "Unable to update order."
    );
  } finally {
    setBusy(false);
  }
}


async function manageDelivery(
  orderId: string,
  action: "pack" | "ship" | "deliver" | "cancel" | "refund"
) {
  if (!supabase || busy) return;

  let courierName: string | null = null;
  let trackingNumber: string | null = null;
  let trackingUrl: string | null = null;

  if (action === "ship") {
    courierName = window.prompt("Enter courier company name:");
    if (!courierName?.trim()) return;

    trackingNumber = window.prompt("Enter tracking number:");
    if (!trackingNumber?.trim()) return;

    trackingUrl = window.prompt(
      "Enter HTTPS tracking link (optional):",
      ""
    );

    if (trackingUrl === null) return;
  }

  const confirmations = {
    pack: "Confirm that this order is packed?",
    ship: "Confirm that this order has been dispatched?",
    deliver: "Confirm that the customer received this order?",
    cancel: "Cancel this order and restore deducted stock, if any?",
    refund: "Have you already refunded the full payment to the customer?"
  };

  if (!window.confirm(confirmations[action])) return;

  setBusy(true);
  setOrdersError("");
  setMessage("");

  try {
    const { data, error } = await supabase.rpc(
      "manage_order_delivery",
      {
        p_order_id: orderId,
        p_action: action,
        p_courier_name: courierName,
        p_tracking_number: trackingNumber,
        p_tracking_url: trackingUrl
      }
    );

    if (error) throw error;

    if (!data?.success) {
      throw new Error("Order update failed.");
    }

    const messages = {
      pack: "Order marked as packed.",
      ship: "Courier tracking details saved.",
      deliver: "Order marked as delivered.",
      cancel: "Order cancelled. Deducted stock restored, if applicable.",
      refund: "Refund recorded successfully."
    };

    setMessage(messages[action]);

    await Promise.all([
      loadOrders(),
      loadData()
    ]);

  } catch (error: any) {
    setOrdersError(
      error?.message || "Unable to update order."
    );
  } finally {
    setBusy(false);
  }
}
 
async function loadOrders() {
  if (!supabase) return;

  setOrdersLoading(true);
  setOrdersError("");

  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    setOrders(data ?? []);
  } catch {
    setOrdersError("Unable to load orders.");
  } finally {
    setOrdersLoading(false);
  }
}

  async function loadData() {
    if (!supabase) return;
    const [p, c, s] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("id,name").order("name"),
      supabase.from("site_settings").select("courier_fee,free_courier_threshold").eq("id", 1).maybeSingle()
    ]);
    if (p.error) setMessage(p.error.message); else setProducts((p.data ?? []) as Product[]);
    if (c.error) setMessage(c.error.message); else setCategories((c.data ?? []) as Category[]);
    if (s.data) setSettings({ courier_fee: Number(s.data.courier_fee ?? 60), free_courier_threshold: Number(s.data.free_courier_threshold ?? 0) });
  }
  async function login(e: FormEvent) { e.preventDefault(); if (!supabase) return; setBusy(true); setMessage(""); const { error } = await supabase.auth.signInWithPassword({ email, password }); setBusy(false); if (error) setMessage(error.message); }
  async function requestPasswordReset(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); setMessage("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    setBusy(false);
    setMessage(error ? error.message : "Password reset email அனுப்பப்பட்டது. Inbox / Spam பார்க்கவும். புதிய email-ல் உள்ள link-ஐ இந்த browser-ல் திறக்கவும்.");
  }
  async function updatePassword(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    if (newPassword.length < 8) { setMessage("Password குறைந்தது 8 characters இருக்க வேண்டும்."); return; }
    if (newPassword !== confirmPassword) { setMessage("இரண்டு Password-களும் ஒரே மாதிரி இல்லை."); return; }
    setBusy(true); setMessage("");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    if (error) { setMessage(error.message); return; }
    setNewPassword(""); setConfirmPassword("");
    setRecoveryMode(false); setForgotMode(false);
    await supabase.auth.signOut();
    setSession(null);
    setMessage("Password மாற்றப்பட்டது. புதிய Password கொண்டு Sign in செய்யுங்கள்.");
  }
  function startEdit(p: Product) { setEditing(p.id); setImage(null); setForm({ name: p.name, category_id: p.category_id ?? "", description: p.description ?? "", price: String(p.price), compare_price: p.compare_price == null ? "" : String(p.compare_price), size: p.size ?? "", stock_quantity: String(p.stock_quantity ?? 0), image_url: p.image_url ?? "", is_active: p.is_active }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function resetForm() { setEditing(null); setImage(null); setForm(blank); }
  async function saveProduct(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    if (!form.name.trim() || form.price === "" || Number(form.price) < 0) { setMessage("Product name மற்றும் சரியான price அவசியம்."); return; }
    setBusy(true); setMessage(""); let imageUrl = form.image_url || null;
    if (image) {
      const safeName = image.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
      const path = `${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("qiuiks-products").upload(path, image, { upsert: true, contentType: image.type });
      if (uploadError) { setBusy(false); setMessage(`Image upload failed: ${uploadError.message}`); return; }
      const { data } = supabase.storage.from("qiuiks-products").getPublicUrl(path); imageUrl = data.publicUrl;
    }
    const payload = { name: form.name.trim(), slug: form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), category_id: form.category_id || null, description: form.description || null, price: Number(form.price), compare_price: form.compare_price === "" ? null : Number(form.compare_price), size: form.size || null, stock_quantity: Number(form.stock_quantity || 0), image_url: imageUrl, is_active: Boolean(form.is_active), updated_at: new Date().toISOString() };
    const result = editing ? await supabase.from("products").update(payload).eq("id", editing) : await supabase.from("products").insert(payload);
    setBusy(false); if (result.error) { setMessage(result.error.message); return; }
    setMessage("Product saved successfully."); resetForm(); await loadData();
  }
  async function toggleProduct(p: Product) { if (!supabase) return; const { error } = await supabase.from("products").update({ is_active: !p.is_active, updated_at: new Date().toISOString() }).eq("id", p.id); setMessage(error?.message ?? "Product status updated."); await loadData(); }
  async function deleteProduct(p: Product) { if (!supabase || !window.confirm(`Delete ${p.name}? This cannot be undone.`)) return; const { error } = await supabase.from("products").delete().eq("id", p.id); setMessage(error?.message ?? "Product deleted."); await loadData(); }
  async function saveSettings(e: FormEvent) { e.preventDefault(); if (!supabase) return; setBusy(true); const payload = { id: 1, courier_fee: Math.max(0, Number(settings.courier_fee)), free_courier_threshold: Math.max(0, Number(settings.free_courier_threshold)), updated_at: new Date().toISOString() }; const { error } = await supabase.from("site_settings").upsert(payload); setBusy(false); setMessage(error?.message ?? "Courier settings saved."); }
  function fileChange(e: ChangeEvent<HTMLInputElement>) { const file = e.target.files?.[0] ?? null; if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setMessage("JPG, PNG அல்லது WEBP image மட்டும் upload செய்யவும்."); e.target.value = ""; return; } if (file && file.size > 5 * 1024 * 1024) { setMessage("Image size 5 MB-க்குள் இருக்க வேண்டும்."); e.target.value = ""; return; } setImage(file); }

  if (!isSupabaseConfigured) return <main className="admin-wrap"><div className="admin-panel"><h1>QIUIKS HERBALS Admin</h1><p>Supabase environment variables அமைக்கப்படவில்லை. Netlify environment settings-ல் .env.example-இல் உள்ள இரண்டு values-ஐ நிரப்பவும்.</p><a href="/">Back to store</a></div></main>;
  if (recoveryMode) return <main className="admin-wrap"><form className="admin-panel login-panel" onSubmit={updatePassword}><p className="eyebrow">QIUIKS HERBALS</p><h1>Set new password</h1><label>New password<input type="password" minLength={8} value={newPassword} onChange={e => setNewPassword(e.target.value)} required autoComplete="new-password"/></label><label>Confirm new password<input type="password" minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required autoComplete="new-password"/></label><button className="gold-button full" disabled={busy}>{busy ? "Please wait..." : "Save new password"}</button>{message && <p className="admin-message">{message}</p>}</form></main>;
  if (!session) return <main className="admin-wrap"><form className="admin-panel login-panel" onSubmit={forgotMode ? requestPasswordReset : login}><p className="eyebrow">QIUIKS HERBALS</p><h1>{forgotMode ? "Reset Admin Password" : "Admin Login"}</h1><label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username"/></label>{!forgotMode && <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password"/></label>}<button className="gold-button full" disabled={busy}>{busy ? "Please wait..." : forgotMode ? "Send reset email" : "Sign in"}</button>{message && <p className="admin-message">{message}</p>}<button type="button" className="outline-button" onClick={() => { setForgotMode(!forgotMode); setMessage(""); }}>{forgotMode ? "Back to sign in" : "Forgot password?"}</button><a href="/">← Back to store</a></form></main>;

  return <main className="admin-wrap"><div className="admin-dashboard"><div className="admin-head"><div><p className="eyebrow">QIUIKS HERBALS</p><h1>Store Admin</h1></div><div><a href="/">View website</a><button className="outline-button" onClick={() => supabase?.auth.signOut()}>Sign out</button></div></div>{message && <p className="admin-message">{message}</p>}
   
<section className="admin-panel">
  <h2>Order Management ({orders.length})</h2>

  <div className="admin-form">
    <label>
      Search orders
      <input
        placeholder="Order ID, Name or Phone"
        value={orderSearch}
        onChange={e => setOrderSearch(e.target.value)}
      />
    </label>

    <label>
      Order status
      <select
        value={orderFilter}
        onChange={e => setOrderFilter(e.target.value)}
      >
        <option value="all">All Orders</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="packed">Packed</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </label>

    <button
      type="button"
      className="outline-button"
      onClick={loadOrders}
      disabled={ordersLoading}
    >
      {ordersLoading ? "Loading..." : "Refresh Orders"}
    </button>
  </div>

  {ordersError && (
    <p role="alert">{ordersError}</p>
  )}

  {!ordersLoading && !ordersError && orders.length === 0 && (
    <p>No orders available.</p>
  )}

  {orders
    .filter(o => {
      const search = orderSearch.trim().toLowerCase();

      const matchesSearch = [
        o.order_number,
        o.customer_name,
        o.phone
      ].some(value =>
        String(value ?? "").toLowerCase().includes(search)
      );

      const matchesStatus =
        orderFilter === "all" ||
        o.order_status === orderFilter;

      return matchesSearch && matchesStatus;
    })
    .map(o => (
      <div
        key={o.id}
        style={{
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "16px",
          marginTop: "15px"
        }}
      >
        <h3>{o.order_number}</h3>

        <p>
          {new Date(o.created_at).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata"
          })}
        </p>

        <p><b>Customer:</b> {o.customer_name}</p>
        <p><b>Phone:</b> {o.phone}</p>
        <p><b>Alternate Phone:</b> {o.alternate_phone || "-"}</p>

        <p>
          <b>Address:</b> {o.address}, {o.city},
          {" "}{o.district}, {o.state} - {o.pincode}
        </p>

        <p><b>Notes:</b> {o.customer_notes || "-"}</p>

        <hr />

        <h4>Ordered Products</h4>

        {(o.order_items ?? []).map((item: any) => (
          <p key={item.id}>
            {item.product_name} ({item.pack_size || "-"})
            {" × "}{item.quantity}
            {" = ₹"}{item.total_price}
          </p>
        ))}

        <hr />

        <p>Subtotal: ₹{o.subtotal}</p>
        <p>Courier: ₹{o.shipping_charge}</p>
        <h3>Total: ₹{o.total_amount}</h3>

        <p><b>Payment Status:</b> {o.payment_status}</p>
        <p><b>Order Status:</b> {o.order_status}</p>

<div
  style={{
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "15px"
  }}
>
  {o.payment_status === "pending" &&
    o.order_status === "pending" && (
      <button
        type="button"
        className="gold-button"
        disabled={busy || ordersLoading}
        onClick={() => manageOrder(o.id, "mark_paid")}
      >
        Mark as Paid
      </button>
  )}

  {o.payment_status === "paid" &&
    o.order_status === "pending" && (
      <button
        type="button"
        className="gold-button"
        disabled={busy || ordersLoading}
        onClick={() => manageOrder(o.id, "confirm")}
      >
        Confirm Order
      </button>
  )}

 
{o.order_status === "confirmed" && (
  <button
    type="button"
    className="gold-button"
    disabled={busy || ordersLoading}
    onClick={() => manageDelivery(o.id, "pack")}
  >
    Mark as Packed
  </button>
)}

{o.order_status === "packed" && (
  <button
    type="button"
    className="gold-button"
    disabled={busy || ordersLoading}
    onClick={() => manageDelivery(o.id, "ship")}
  >
    Mark as Shipped
  </button>
)}

{o.order_status === "shipped" && (
  <button
    type="button"
    className="gold-button"
    disabled={busy || ordersLoading}
    onClick={() => manageDelivery(o.id, "deliver")}
  >
    Mark as Delivered
  </button>
)}

{["pending", "confirmed", "packed"].includes(
  o.order_status
) && (
  <button
    type="button"
    className="danger-button"
    disabled={busy || ordersLoading}
    onClick={() => manageDelivery(o.id, "cancel")}
  >
    Cancel Order
  </button>
)}

{o.order_status === "cancelled" &&
  o.payment_status === "paid" && (
    <button
      type="button"
      className="outline-button"
      disabled={busy || ordersLoading}
      onClick={() => manageDelivery(o.id, "refund")}
    >
      Mark as Refunded
    </button>
)}

{o.tracking_number && (
  <div style={{ width: "100%", marginTop: "10px" }}>
    <p><b>Courier:</b> {o.courier_name || "-"}</p>
    <p><b>Tracking Number:</b> {o.tracking_number}</p>

    {o.tracking_url &&
      /^https:\/\//i.test(o.tracking_url) && (
        <a
          href={o.tracking_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Track Shipment
        </a>
    )}
  </div>
)}

{o.payment_reference && (
  <p style={{ width: "100%" }}>
    <b>Payment Reference:</b> {o.payment_reference}
  </p>
)}

  {o.stock_deducted === true && (
    <p>Stock deducted successfully.</p>
  )}
</div>

      </div>
    ))}
</section>

    <section className="admin-panel"><h2>{editing ? "Edit product" : "Add a product"}</h2><form className="admin-form" onSubmit={saveProduct}><label>Product name *<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required/></label><label>Category<select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}><option value="">Choose category</option>{categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Price (₹) *<input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required/></label><label>Compare price (₹)<input type="number" min="0" step="0.01" value={form.compare_price} onChange={e => setForm({ ...form, compare_price: e.target.value })}/></label><label>Pack size<input value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} placeholder="e.g. 100 ml"/></label><label>Stock quantity<input type="number" min="0" value={form.stock_quantity} onChange={e => setForm({ ...form, stock_quantity: e.target.value })}/></label><label className="wide">Description<textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><label className="wide">Product image (JPG / PNG / WEBP, max 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={fileChange}/></label>{form.image_url && <div className="wide current-image"><img src={form.image_url} alt="Current product"/><span>Current image</span></div>}<label className="check-label"><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })}/> Visible in store</label><div className="form-actions"><button className="gold-button" disabled={busy}>{busy ? "Saving..." : editing ? "Update product" : "Add product"}</button>{editing && <button type="button" className="outline-button" onClick={resetForm}>Cancel edit</button>}</div></form></section>
    <section className="admin-panel"><h2>Products ({products.length})</h2>{products.length === 0 ? <p>No products added yet.</p> : <div className="admin-product-list">{products.map(p => <div className="admin-product" key={p.id}><div className="admin-thumb">{p.image_url ? <img src={p.image_url} alt=""/> : "Q"}</div><div className="admin-product-main"><b>{p.name}</b><small>₹{p.price} · {p.size || "Size not set"} · {p.is_active ? "Visible" : "Hidden"}</small></div><button className="outline-button" onClick={() => startEdit(p)}>Edit</button><button className="outline-button" onClick={() => toggleProduct(p)}>{p.is_active ? "Hide" : "Show"}</button><button className="danger-button" onClick={() => deleteProduct(p)}>Delete</button></div>)}</div>}</section>
    <section className="admin-panel"><h2>Courier settings</h2><p className="muted">Change the standard courier fee and optional free-courier order threshold. Set threshold to 0 to disable automatic free courier.</p><form className="admin-form settings-form" onSubmit={saveSettings}><label>Courier fee (₹)<input type="number" min="0" value={settings.courier_fee} onChange={e => setSettings({ ...settings, courier_fee: Number(e.target.value) })}/></label><label>Free courier threshold (₹)<input type="number" min="0" value={settings.free_courier_threshold} onChange={e => setSettings({ ...settings, free_courier_threshold: Number(e.target.value) })}/></label><div className="form-actions"><button className="gold-button" disabled={busy}>Save courier settings</button></div></form></section>
  </div></main>;
}
