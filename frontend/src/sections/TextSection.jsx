import Reveal from '../components/Reveal.jsx';
import { splitLines } from '../api.js';

export default function TextSection({ section }) {
  const paragraphs = (section.content || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="text-section">
      <Reveal className="glass text-section__card">
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </Reveal>
      {section.items.length > 0 && (
        <div className="text-section__extras">
          {section.items.map((it, i) => (
            <Reveal key={it.id} delay={i * 80} className="glass mini-card">
              {it.highlight && <strong className="gradient-text">{it.highlight}</strong>}
              <h4>{it.title}</h4>
              {splitLines(it.description).map((l, j) => <p key={j}>{l}</p>)}
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
