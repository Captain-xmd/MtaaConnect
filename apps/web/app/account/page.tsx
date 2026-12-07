"use client";
import { useEffect, useState } from "react";
import Nav, { Footer } from "../components/Nav";
import { supabase } from "../lib/supabase";

type Profile = { full_name: string; phone: string | null; platform_role: string } | null;
type Biz = { name: string; status: string; category: string | null }[];

export default function AccountPage() {
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>(null);
  const [biz, setBiz] = useState<Biz>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) { window.location.href = "/login"; return; }
      setEmail(user.email ?? null);
      const p = await supabase.from("profiles").select("full_name,phone,platform_role").eq("id", user.id).maybeSingle();
      setProfile(p.data as Profile);
      const b = await supabase.from("businesses").select("name,status,category").eq("owner_id", user.id);
      setBiz((b.data as Biz) ?? []);
      setLoading(false);
    })();
  }, []);

  async function signOut() { await supabase.auth.signOut(); window.location.href = "/"; }

  return (
    <>
      <Nav />
      <main className="shell" style={{ paddingTop: 40, minHeight: "60vh" }}>
        {loading ? <p>Loading…</p> : (<>
          <div className="sectionHead">
            <div><h2>Hello, {profile?.full_name ?? email} 👋</h2><p>{email} · {profile?.phone ?? "no phone"}</p></div>
            <button className="btn btnLine" onClick={signOut}>Sign out</button>
          </div>
          <h3>Your businesses</h3>
          {biz.length === 0 ? <p style={{ color: "#64748b" }}>No businesses yet. <a className="link" href="/business/register">Register one →</a></p> : (
            <div className="grid">{biz.map((b) => (
              <article className="card" key={b.name}><div className="cardBody"><h3>{b.name}</h3><span className="tag">{b.category}</span>
                <div className="cardFoot"><span className="mini">{b.status === "pending" ? "⏳ Pending review" : b.status}</span></div></div></article>
            ))}</div>
          )}
        </>)}
      </main>
      <Footer />
    </>
  );
}
