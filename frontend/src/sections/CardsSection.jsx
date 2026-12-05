import Reveal from '../components/Reveal.jsx';
import { Icon } from '../components/Icons.jsx';
import { splitLines, splitTags } from '../api.js';
import { spot } from './SkillsSection.jsx';

export default function CardsSection({ section }) {
  return (
    <div className="cards-grid">
      {section.items.map((it, i) => (
        <Reveal key={it.id} delay={(i % 3) * 90} className="glass info-card spotlight" onMouseMove={spot}>
          <div className="info-card__icon">
            {it.imageUrl ? <img src={it.imageUrl} alt="" /> : <Icon.Award />}
          </div>
          <div>
            <h3>{it.title}</h3>
            {(it.subtitle || it.period) && <p className="info-card__sub">{[it.subtitle, it.period].filter(Boolean).join(' · ')}</p>}
            {splitLines(it.description).map((l, j) => <p key={j} className="muted">{l}</p>)}
            {splitTags(it.tags).length > 0 && <div className="chips">{splitTags(it.tags).map((t) => <span key={t} className="chip">{t}</span>)}</div>}
            {it.linkUrl && <a className="link" href={it.linkUrl} target="_blank" rel="noreferrer">{it.linkLabel || 'View credential'} ↗</a>}
          </div>
        </Reveal>
      ))}
    </div>
  );
}
