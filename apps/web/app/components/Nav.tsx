export function Brand() {
  return <a className="brand" href="/"><span className="logo">M</span>Mtaa<em>Connect</em></a>;
}
export default function Nav() {
  return (
    <header className="topbar"><div className="shell nav">
      <Brand />
      <nav className="navLinks">
        <a href="/marketplace">Marketplace</a>
        <a href="/#how">How it works</a>
        <a href="/login">Sign in</a>
        <a className="cta" href="/business/register">Sell on Mtaa</a>
      </nav>
    </div></header>
  );
}
export function Footer() {
  return (
    <footer><div className="shell foot">
      <Brand />
      <nav><a href="/marketplace">Marketplace</a><a href="/business/register">Register a business</a><a href="/login">Sign in</a></nav>
      <span>© {new Date().getFullYear()} MtaaConnect · Connecting Businesses. Empowering Communities.</span>
    </div></footer>
  );
}
