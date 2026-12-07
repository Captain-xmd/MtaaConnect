import { Brand } from './Nav';
export default function AuthSide({ title, text, perks }: { title: string; text: string; perks: string[] }) {
  return (
    <aside className="side">
      <Brand />
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <ul className="perks">{perks.map((p) => <li key={p}><span>✓</span>{p}</li>)}</ul>
      </div>
      <div className="quote">Connecting Businesses. Empowering Communities.</div>
    </aside>
  );
}
