import Reveal from '../components/Reveal.jsx';
import { spot } from './SkillsSection.jsx';

export default function QuotesSection({ section }) {
  return (
    <div className="quotes-grid">
      {section.items.map((it, i) => (
        <Reveal key={it.id} delay={(i % 3) * 100} as="figure" className="glass quote spotlight" onMouseMove={spot}>
          <span className="quote__mark gradient-text" aria-hidden="true">“</span>
          <blockquote>{it.description}</blockquote>
          <figcaption className="quote__who">
            {it.imageUrl
              ? <img src={it.imageUrl} alt="" className="quote__avatar" />
              : <span className="quote__avatar quote__avatar--initials">{initials(it.title)}</span>}
            <span>
              <strong>{it.linkUrl ? <a href={it.linkUrl} target="_blank" rel="noreferrer">{it.title}</a> : it.title}</strong>
              {it.subtitle && <small>{it.subtitle}</small>}
            </span>
          </figcaption>
        </Reveal>
      ))}
    </div>
  );
}

const initials = (name = '') => name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
