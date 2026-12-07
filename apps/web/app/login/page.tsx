"use client";
import { useState } from "react";
import AuthSide from "../components/AuthSide";
import { supabase, supabaseConfigured, friendlyAuthError } from "../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return setMsg("Enter your email and password.");
    if (!supabaseConfigured) return setMsg("Supabase is not configured. Add your keys to apps/web/.env and restart.");
    setBusy(true); setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) { setBusy(false); return setMsg(friendlyAuthError(error.message)); }
    window.location.href = "/account";
  }
  return (
    <div className="auth">
      <AuthSide title="Welcome back." text="Sign in to manage your orders, shop or favourites."
        perks={["Track your orders", "Manage your business", "Pay securely with M-Pesa"]} />
      <div className="main"><div className="panel">
        <div className="tabs"><a className="on" href="/login">Sign in</a><a href="/register">Create account</a></div>
        <h1>Sign in</h1><p>Good to see you again.</p>
        <form className="formCard" method="post" onSubmit={submit} noValidate>
          <div className="field"><label>Email</label><div className="input"><span>✉️</span><input name="email" id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div></div>
          <div className="field"><label>Password</label><div className="input"><span>🔒</span><input name="password" id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" /></div></div>
          {msg && <div className="err" role="alert">{msg}</div>}
          <button className="btn btnGreen" style={{ width: "100%", marginTop: 14 }} type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <div className="alt">New here? <a href="/register">Create an account</a> · <a href="/business/register">Register a business</a></div>
      </div></div>
    </div>
  );
}
