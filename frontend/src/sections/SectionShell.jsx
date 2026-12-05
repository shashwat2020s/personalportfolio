import Reveal from '../components/Reveal.jsx';

export default function SectionShell({ section, index, children }) {
  return (
    <section id={section.slug} className={`section section--${section.type.toLowerCase()}`}>
      <div className="container">
        <Reveal className="section__head">
          <span className="section__index mono">{String(index + 1).padStart(2, '0')}.</span>
          <div>
            {section.subtitle && <p className="section__eyebrow">{section.subtitle}</p>}
            <h2 className="section__title">{section.title}</h2>
          </div>
          <span className="section__line" />
        </Reveal>
        {children}
      </div>
    </section>
  );
}
