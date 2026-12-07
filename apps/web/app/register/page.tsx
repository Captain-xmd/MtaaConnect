"use client";
import { useState } from "react";
import AuthSide from "../components/AuthSide";
import { supabase, supabaseConfigured, friendlyAuthError } from "../lib/supabase";

export default function CustomerRegisterPage() {
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const up = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const score = [f.password.length >= 8, /[A-Z]/.test(f.password), /\d/.test(f.password), /[^A-Za-z0-9]/.test(f.password)].filter(Boolean).length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email)) return setMsg("Enter your name and a valid email.");
    if (score < 2) return setMsg("Choose a stronger password (8+ characters with a number or capital).");
    if (!supabaseConfigured) return setMsg("Supabase is not configured. Add your keys to apps/web/.env and restart.");
    setBusy(true); setMsg("");
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(), password: f.password,
      options: { emailRedirectTo: `${window.location.origin}/account`, data: { full_name: f.name.trim(), phone: f.phone.trim() } },
    });
    setBusy(false);
    if (error) return setMsg(friendlyAuthError(error.message));
    setNeedsConfirm(!data.session); setOk(true);
  }
  return (
    <div className="auth">
      <AuthSide title="Shop local. Support your mtaa." text="Create a free account to order from businesses near you."
        perks={["Discover shops in Rongo & Migori", "Order and pay with M-Pesa", "Save your favourite sellers"]} />
      <div className="main"><div className="panel">
        <div className="tabs"><a href="/login">Sign in</a><a className="on" href="/register">Create account</a></div>
        {ok ? (
          <div className="formCard success"><div className="tick">✓</div><h2>Welcome, {f.name.split(" ")[0]}!</h2><p>{needsConfirm ? `We sent a confirmation link to ${f.email}. Open it, then sign in.` : "Your account is ready."}</p>
            <a className="btn btnGreen" href={needsConfirm ? "/login" : "/marketplace"}>{needsConfirm ? "Go to sign in" : "Start shopping"}</a></div>
        ) : (<>
          <h1>Create your account</h1><p>Join the community marketplace.</p>
          <form className="formCard" method="post" onSubmit={submit} noValidate>
            <div className="field"><label>Full name</label><div className="input"><span>👤</span><input name="name" autoComplete="name" value={f.name} onChange={(e) => up("name", e.target.value)} placeholder="Your full name" /></div></div>
            <div className="row2">
              <div className="field"><label>Email</label><div className="input"><span>✉️</span><input name="email" type="email" autoComplete="username" value={f.email} onChange={(e) => up("email", e.target.value)} placeholder="you@example.com" /></div></div>
              <div className="field"><label>Phone</label><div className="input"><span>📞</span><input name="phone" type="tel" autoComplete="tel" value={f.phone} onChange={(e) => up("phone", e.target.value)} placeholder="0712 345 678" /></div></div>
            </div>
            <div className="field"><label>Password</label><div className="input"><span>🔒</span><input name="password" type={show ? "text" : "password"} autoComplete="new-password" value={f.password} onChange={(e) => up("password", e.target.value)} placeholder="Create a password" />
              <button type="button" onClick={() => setShow(!show)} style={{ border: 0, background: "none", cursor: "pointer", color: "#64748b", fontWeight: 600 }}>{show ? "Hide" : "Show"}</button></div>
              <div className="strength">{[0, 1, 2, 3].map((i) => <i key={i} className={i < score ? "on" : ""} />)}</div></div>
            {msg && <div className="err" role="alert">{msg}</div>}
            <button className="btn btnGreen" style={{ width: "100%", marginTop: 14 }} type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
          </form>
          <div className="alt">Selling something? <a href="/business/register">Register a business</a></div>
        </>)}
      </div></div>
    </div>
  );
}
