import Reveal from '../components/Reveal.jsx';
import { splitTags } from '../api.js';

export default function SkillsSection({ section }) {
  return (
    <div className="skills-grid">
      {section.items.map((it, i) => (
        <Reveal key={it.id} delay={(i % 4) * 80} className="glass skill-card spotlight" onMouseMove={spot}>
          <h3>{it.title}</h3>
          {it.subtitle && <p className="muted">{it.subtitle}</p>}
          <div className="chips">
            {splitTags(it.tags).map((t) => <span key={t} className="chip chip--skill">{t}</span>)}
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Moves the radial glow on hovered cards to follow the cursor. */
export function spot(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}
