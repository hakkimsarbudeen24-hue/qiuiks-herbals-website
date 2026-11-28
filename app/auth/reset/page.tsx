"use client";

import { FormEvent, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/Lib/supabase";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Recovery link சரிபார்க்கப்படுகிறது...");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!supabase) { setStatus("Supabase configuration இல்லை."); return; }
    let active = true;
    const client = supabase;
    async function checkLink() {
      const params = new URLSearchParams(window.location.search);
      const error = params.get("error_description") || params.get("error");
      if (error) { setStatus(decodeURIComponent(error.replace(/\+/g, " "))); return; }
      const code = params.get("code");
      if (code) {
        const { error: exchangeError } = await client.auth.exchangeCodeForSession(code);
        if (exchangeError) { if (active) setStatus(exchangeError.message); return; }
        window.history.replaceState(null, "", "/auth/reset");
      }
      // Supabase JS automatically processes implicit recovery tokens in the URL hash.
      const { data: { session } } = await client.auth.getSession();
      if (!active) return;
      if (session) { setReady(true); setStatus(""); }
      else setStatus("Link காலாவதியாகியிருக்கலாம். Admin Login-ல் Forgot password மூலம் புதிய link பெறுங்கள்.");
    }
    const { data: listener } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" && session) { setReady(true); setStatus(""); }
    });
    void checkLink();
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !ready) return;
    if (password.length < 8) { setStatus("குறைந்தது 8 எழுத்துகள் உள்ள Password கொடுக்கவும்."); return; }
    if (password !== confirm) { setStatus("இரண்டு Password-களும் பொருந்தவில்லை."); return; }
    setBusy(true); setStatus("");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setStatus(error.message); setBusy(false); return; }
    await supabase.auth.signOut();
    setPassword(""); setConfirm(""); setDone(true); setBusy(false);
    setStatus("Password மாற்றப்பட்டது. புதிய Password கொண்டு Admin Login செய்யுங்கள்.");
  }

  return <main className="admin-wrap"><div className="admin-panel login-panel">
    <p className="eyebrow">QIUIKS HERBALS</p><h1>Reset Admin Password</h1>
    {!isSupabaseConfigured ? <p>Supabase settings தேவை.</p> : done ? <p>{status}</p> : ready ?
      <form onSubmit={save} className="admin-form">
        <label>New Password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)}/></label>
        <label>Confirm Password<input type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)}/></label>
        <button className="gold-button full" disabled={busy}>{busy ? "Please wait..." : "Save new password"}</button>
      </form> : null}
    {status && !done && <p className="admin-message">{status}</p>}
    <a href="/admin">← Back to Admin Login</a>
  </div></main>;
}
