import Reveal from '../components/Reveal.jsx';
import { Icon } from '../components/Icons.jsx';
import { splitLines, splitTags } from '../api.js';
import { spot } from './SkillsSection.jsx';

export default function ProjectsSection({ section }) {
  return (
    <div className="projects-grid">
      {section.items.map((it, i) => (
        <Reveal key={it.id} delay={(i % 3) * 100} className={`project-card spotlight ${i === 0 ? 'project-card--wide' : ''}`} onMouseMove={spot}>
          <div className="project-card__inner">
            {it.imageUrl && <img className="project-card__img" src={it.imageUrl} alt={it.title} loading="lazy" />}
            <div className="project-card__top">
              <span className="project-card__num mono">{String(i + 1).padStart(2, '0')}</span>
              {it.highlight && <span className="chip chip--accent">{it.highlight}</span>}
            </div>
            <h3>{it.title}</h3>
            {it.subtitle && <p className="project-card__sub">{it.subtitle}</p>}
            <ul className="bullets">
              {splitLines(it.description).map((l, j) => <li key={j}>{l}</li>)}
            </ul>
            <div className="project-card__foot">
              <div className="chips">{splitTags(it.tags).map((t) => <span key={t} className="chip chip--tech mono">{t}</span>)}</div>
              {it.linkUrl && (
                <a className="icon-link" href={it.linkUrl} target="_blank" rel="noreferrer">
                  {it.linkLabel || 'View'} <Icon.External width={16} height={16} />
                </a>
              )}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
