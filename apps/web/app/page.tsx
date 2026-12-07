import Nav, { Footer } from './components/Nav';

const categories = [
  { n: 'Groceries', i: '🥬', d: 'Fresh & everyday' },
  { n: 'Fashion', i: '👗', d: 'Style from local tailors' },
  { n: 'Electronics', i: '📱', d: 'Phones, gadgets, repairs' },
  { n: 'Agriculture', i: '🌽', d: 'Farm produce & inputs' },
  { n: 'Food & Dining', i: '🍲', d: 'Eateries & takeaways' },
  { n: 'Services', i: '🛠️', d: 'Trusted local pros' },
];
const steps = [
  { t: 'Create your shop', d: 'Register your business in under two minutes — no paperwork headaches.' },
  { t: 'List what you sell', d: 'Add products and services, set prices and keep stock up to date.' },
  { t: 'Get orders, get paid', d: 'Customers across Rongo and Migori find you, order and pay with M-Pesa.' },
];

export default function HomePage() {
  return (
    <>
      <Nav />
      <main className="shell">
        <section className="hero">
          <span className="pill"><i /> NOW LIVE IN RONGO &amp; MIGORI</span>
          <h1>Your marketplace.<br /><span className="grad">Your business.</span></h1>
          <p>Discover local shops, find trusted services and connect with businesses right in your community.</p>
          <form className="heroSearch" action="/marketplace">
            <input name="q" placeholder="Search fresh produce, tailors, electronics…" aria-label="Search" />
            <button className="btn btnGreen" type="submit">Search</button>
          </form>
          <div className="actions">
            <a className="btn btnGold" href="/marketplace">Explore marketplace →</a>
            <a className="btn btnGhost" href="/business/register">Register a business</a>
          </div>
          <div className="stats">
            <div><b>6+</b><span>Categories</span></div>
            <div><b>100%</b><span>Local sellers</span></div>
            <div><b>M-Pesa</b><span>Ready payments</span></div>
          </div>
        </section>

        <section id="categories" className="section">
          <div className="sectionHead">
            <div><h2>Explore categories</h2><p>Find exactly what your mtaa has to offer.</p></div>
            <a className="link" href="/marketplace">View all →</a>
          </div>
          <div className="categories">
            {categories.map((c) => (
              <a className="category" href="/marketplace" key={c.n}>
                <span className="ico">{c.i}</span>
                <div>{c.n}<small>{c.d}</small></div>
              </a>
            ))}
          </div>
        </section>

        <section id="how" className="section">
          <div className="sectionHead"><div><h2>How it works</h2><p>From sign-up to first sale in three simple steps.</p></div></div>
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={s.t}><div className="n">{i + 1}</div><h3>{s.t}</h3><p>{s.d}</p></div>
            ))}
          </div>
        </section>

        <section id="business" className="callout">
          <div style={{ position: 'relative' }}>
            <h2>Grow your business with MtaaConnect</h2>
            <p>Manage products, orders, stock and sales from one place — built for Kenyan entrepreneurs.</p>
          </div>
          <a className="btn btnGold" style={{ position: 'relative' }} href="/business/register">Get started free</a>
        </section>
      </main>
      <Footer />
    </>
  );
}
