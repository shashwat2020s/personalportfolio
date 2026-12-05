import Reveal from '../components/Reveal.jsx';
import { splitLines, splitTags } from '../api.js';

export default function TimelineSection({ section }) {
  return (
    <ol className="timeline">
      {section.items.map((it, i) => (
        <Reveal as="li" key={it.id} delay={i * 100} className="timeline__item">
          <span className="timeline__dot" />
          <div className="glass timeline__card">
            <div className="timeline__top">
              <div>
                <h3>{it.title}</h3>
                {it.subtitle && <p className="timeline__org">{it.subtitle}{it.location ? ` · ${it.location}` : ''}</p>}
              </div>
              <div className="timeline__meta">
                {it.period && <span className="chip chip--period mono">{it.period}</span>}
                {it.highlight && <span className="chip chip--accent">{it.highlight}</span>}
              </div>
            </div>
            {splitLines(it.description).length > 0 && (
              <ul className="bullets">
                {splitLines(it.description).map((l, j) => <li key={j}>{l}</li>)}
              </ul>
            )}
            {splitTags(it.tags).length > 0 && (
              <div className="chips">{splitTags(it.tags).map((t) => <span key={t} className="chip">{t}</span>)}</div>
            )}
            {it.linkUrl && <a className="link" href={it.linkUrl} target="_blank" rel="noreferrer">{it.linkLabel || 'Learn more'} ↗</a>}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
