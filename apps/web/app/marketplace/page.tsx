'use client';
import { useEffect, useMemo, useState } from 'react';
import Nav, { Footer } from '../components/Nav';

const items = [
  { name: 'Fresh Farm Produce', cat: 'Groceries', price: 'From KSh 100', i: '🥬', bg: 'linear-gradient(135deg,#d9f5e5,#b8ecd0)' },
  { name: 'Fashion & Clothing', cat: 'Fashion', price: 'From KSh 350', i: '👗', bg: 'linear-gradient(135deg,#fde4ef,#f9c9de)' },
  { name: 'Electronics', cat: 'Electronics', price: 'From KSh 500', i: '📱', bg: 'linear-gradient(135deg,#dbe8fd,#bcd3fa)' },
  { name: 'Beauty Products', cat: 'Beauty', price: 'From KSh 200', i: '💄', bg: 'linear-gradient(135deg,#f3e0fb,#e3c2f5)' },
  { name: 'Home Essentials', cat: 'Home & Living', price: 'From KSh 150', i: '🏠', bg: 'linear-gradient(135deg,#fdf0d2,#fbe0a2)' },
  { name: 'Local Services', cat: 'Services', price: 'Contact seller', i: '🛠️', bg: 'linear-gradient(135deg,#e1e7ef,#c8d2e0)' },
];
const cats = ['All', ...Array.from(new Set(items.map((p) => p.cat)))];

export default function MarketplacePage() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get('q') ?? ''); }, []);
  const shown = useMemo(() => items.filter((p) =>
    (cat === 'All' || p.cat === cat) && (p.name + p.cat).toLowerCase().includes(q.toLowerCase())), [q, cat]);

  return (
    <>
      <Nav />
      <main className="shell">
        <section className="mHero">
          <h1>Discover your local marketplace</h1>
          <p>Shop from businesses and service providers around Rongo, Migori and across Kenya.</p>
          <div className="heroSearch">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, businesses and services…" aria-label="Search" />
          </div>
        </section>
        <div className="chips">
          {cats.map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="grid">
          {shown.map((p) => (
            <article className="card" key={p.name}>
              <div className="thumb" style={{ background: p.bg }}>{p.i}</div>
              <div className="cardBody">
                <h3>{p.name}</h3><span className="tag">{p.cat}</span>
                <div className="cardFoot"><span className="price">{p.price}</span><a className="mini" href="/login">View</a></div>
              </div>
            </article>
          ))}
          {shown.length === 0 && <div className="empty">😕 Nothing matched “{q}”. Try another search.</div>}
        </div>
        <section className="callout">
          <div style={{ position: 'relative' }}><h2>Own a business?</h2><p>Join MtaaConnect and reach more customers in your area.</p></div>
          <a className="btn btnGold" style={{ position: 'relative' }} href="/business/register">Register your business</a>
        </section>
      </main>
      <Footer />
    </>
  );
}
