"use client";

import { useState } from "react";
import AuthSide from "../../components/AuthSide";
import { supabase, supabaseConfigured, friendlyAuthError } from "../../lib/supabase";

const categories = [
  ["🥬", "Food & Groceries"], ["👗", "Fashion & Clothing"], ["📱", "Electronics"], ["💄", "Beauty & Cosmetics"],
  ["🏠", "Home & Living"], ["🌽", "Agriculture"], ["💼", "Professional Services"], ["✨", "Other"],
];
const labels = ["Business", "Owner", "Review"];

export default function BusinessRegisterPage() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ businessName: "", category: "", location: "", ownerName: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const update = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));

  function next() {
    if (step === 0 && (!form.businessName || !form.category || !form.location)) return setError("Please fill in all fields and pick a category.");
    if (step === 1) {
      if (!form.ownerName || !/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter your name and a valid email.");
      if (form.password.length < 8) return setError("Password must be at least 8 characters.");
      if (!/^(\+?254|0)?[17]\d{8}$/.test(form.phone.replace(/\s/g, ""))) return setError("Enter a valid Kenyan phone number, e.g. 0712 345 678.");
    }
    setError(""); setStep(step + 1);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) return setError("Please accept the terms to continue.");
    if (!supabaseConfigured) return setError("Supabase is not configured. Add your keys to apps/web/.env and restart.");
    setBusy(true); setError("");
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email.trim(), password: form.password,
      options: { emailRedirectTo: `${window.location.origin}/account`, data: { full_name: form.ownerName.trim(), phone: form.phone.trim(), business_name: form.businessName.trim(), category: form.category, location: form.location.trim() } },
    });
    setBusy(false);
    if (err) return setError(friendlyAuthError(err.message));
    setNeedsConfirm(!data.session); setDone(true);
  }

  return (
    <div className="auth">
      <AuthSide title="Put your business on the map." text="Join sellers in Rongo and Migori already reaching more customers online."
        perks={["Free to get started", "Manage products, orders and stock", "Get paid with M-Pesa", "Be found by customers nearby"]} />
      <div className="main"><div className="panel">
        {done ? (
          <div className="formCard success">
            <div className="tick">✓</div>
            <h2>You're all set, {form.ownerName.split(" ")[0]}!</h2>
            <p><b>{form.businessName}</b> has been submitted for review. {needsConfirm ? `Confirm your email (${form.email}) with the link we sent, then sign in.` : "You can sign in now."}</p>
            <div className="btns" style={{ marginTop: 22 }}><a className="btn btnLine" href="/">Home</a><a className="btn btnGreen" href="/login">Sign in</a></div>
          </div>
        ) : (<>
          <a className="back" href="/">← Back home</a>
          <h1>Register your business</h1>
          <p>Takes about two minutes.</p>
          <div className="stepper">
            {labels.map((l, i) => (
              <div key={l} style={{ display: "contents" }}>
                <div className={`dot ${i === step ? "on" : ""} ${i < step ? "done" : ""}`}><b>{i < step ? "✓" : i + 1}</b><span>{l}</span></div>
                {i < labels.length - 1 && <div className={`bar ${i < step ? "full" : ""}`}><i /></div>}
              </div>
            ))}
          </div>
          <form className="formCard" method="post" onSubmit={submit} noValidate>
            {step === 0 && (<>
              <div className="field"><label>Business name</label><div className="input"><span>🏪</span><input value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="e.g. Mama Achieng Groceries" /></div></div>
              <div className="field"><label>Business location</label><div className="input"><span>📍</span><input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Rongo Town, near the market" /></div></div>
              <div className="field"><label>Category</label>
                <div className="catGrid">{categories.map(([i, c]) => (
                  <button type="button" key={c} className={`catOpt ${form.category === c ? "on" : ""}`} onClick={() => update("category", c)}><span>{i}</span>{c}</button>
                ))}</div></div>
            </>)}
            {step === 1 && (<>
              <div className="field"><label>Owner full name</label><div className="input"><span>👤</span><input value={form.ownerName} onChange={(e) => update("ownerName", e.target.value)} placeholder="Your full name" /></div></div>
              <div className="field"><label>Email address</label><div className="input"><span>✉️</span><input name="email" type="email" autoComplete="username" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" /></div></div>
              <div className="field"><label>Phone number (M-Pesa)</label><div className="input"><span>📞</span><input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="0712 345 678" /></div><div className="hint">Customers and payments will use this number.</div></div>
              <div className="field"><label>Create a password</label><div className="input"><span>🔒</span><input name="password" type="password" autoComplete="new-password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 8 characters" /></div><div className="hint">You'll use your email and this password to sign in.</div></div>
            </>)}
            {step === 2 && (<>
              <div className="review">
                {([["Business", form.businessName], ["Category", form.category], ["Location", form.location], ["Owner", form.ownerName], ["Email", form.email], ["Phone", form.phone]] as const)
                  .map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
              </div>
              <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />I confirm these details are correct and agree to the MtaaConnect terms of service.</label>
            </>)}
            {error && <div className="err" role="alert">{error}</div>}
            <div className="btns" style={{ marginTop: 18 }}>
              {step > 0 && <button type="button" className="btn btnLine" onClick={() => { setError(""); setStep(step - 1); }}>Back</button>}
              {step < 2 ? <button type="button" className="btn btnGreen" onClick={next}>Continue →</button>
                : <button type="submit" className="btn btnGreen" disabled={busy}>{busy ? "Submitting…" : "Submit registration"}</button>}
            </div>
          </form>
        </>)}
      </div></div>
    </div>
  );
}
