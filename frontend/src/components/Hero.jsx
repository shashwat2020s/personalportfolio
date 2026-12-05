import { useMemo } from 'react';
import useTyping from './useTyping.js';
import { Icon } from './Icons.jsx';
import { photoUrl, resumeUrl, splitTags } from '../api.js';

export default function Hero({ profile }) {
  const roles = useMemo(() => splitTags(profile.roles), [profile.roles]);
  const typed = useTyping(roles.length ? roles : [profile.headline || '']);
  const [first, ...rest] = (profile.fullName || '').split(' ');
  const avatar = profile.avatarUrl || (profile.photoVersion ? photoUrl(profile.photoVersion) : null);

  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          {profile.availableForWork && (
            <div className="pill pill--live"><span className="dot" /> {profile.headline} · Open to opportunities</div>
          )}
          {!profile.availableForWork && profile.headline && <div className="pill">{profile.headline}</div>}

          <h1 className="hero__title">
            Hi, I'm <span className="gradient-text">{first}</span>{rest.length ? ` ${rest.join(' ')}` : ''}
          </h1>
          <p className="hero__role">
            <span className="mono accent">&gt;</span> {typed}<span className="caret" />
          </p>
          <p className="hero__tagline">{profile.tagline}</p>

          <div className="hero__actions">
            <a href={resumeUrl} className="btn btn--primary btn--glow" download>
              <Icon.Download /> Download Resume
            </a>
            <a href="#contact" className="btn btn--ghost">Let's talk <Icon.Arrow /></a>
          </div>

          <div className="hero__socials">
            {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon.GitHub /></a>}
            {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon.LinkedIn /></a>}
            {profile.email && <a href={`mailto:${profile.email}`} aria-label="Email"><Icon.Mail /></a>}
            {profile.location && <span className="hero__loc"><Icon.Pin width={16} height={16} /> {profile.location}</span>}
          </div>
        </div>

        <div className="hero__visual">
          {avatar ? (
            <div className="avatar-wrap">
              <div className="avatar-ring"><img src={avatar} alt={profile.fullName} /></div>
              <span className="avatar-badge avatar-badge--1 chip chip--glass mono">☕ Java</span>
              <span className="avatar-badge avatar-badge--2 chip chip--glass mono">🍃 Spring Boot</span>
              <span className="avatar-badge avatar-badge--3 chip chip--glass mono">⚛ React</span>
            </div>
          ) : (
            <CodeCard profile={profile} roles={roles} />
          )}
        </div>
      </div>
      <a href="#about" className="hero__scroll" aria-label="Scroll down"><span /></a>
    </section>
  );
}

function CodeCard({ profile, roles }) {
  const cls = (profile.fullName || 'Developer').replace(/\s+/g, '');
  return (
    <div className="code-card">
      <div className="code-card__bar">
        <i /><i /><i />
        <span className="mono">{cls}.java</span>
      </div>
      <pre className="code-card__body mono">
<span className="t-ann">@RestController</span>{'\n'}
<span className="t-kw">public class</span> <span className="t-cls">{cls}</span> {'{'}{'\n'}
{'\n'}
{'  '}<span className="t-kw">String</span> role = <span className="t-str">"{profile.headline}"</span>;{'\n'}
{'  '}<span className="t-kw">String</span>[] stack = {'{'}{'\n'}
{'    '}<span className="t-str">"Java"</span>, <span className="t-str">"Spring Boot"</span>,{'\n'}
{'    '}<span className="t-str">"React.js"</span>, <span className="t-str">"PostgreSQL"</span>{'\n'}
{'  '}{'}'};{'\n'}
{'\n'}
{'  '}<span className="t-ann">@GetMapping</span>(<span className="t-str">"/hire"</span>){'\n'}
{'  '}<span className="t-kw">public</span> <span className="t-cls">Response</span> <span className="t-fn">hire</span>() {'{'}{'\n'}
{'    '}<span className="t-kw">return</span> <span className="t-cls">Response</span>.<span className="t-fn">ok</span>(<span className="t-str">"Let's build 🚀"</span>);{'\n'}
{'  '}{'}'}{'\n'}
{'}'}
      </pre>
      <div className="code-card__chips">
        {roles.slice(0, 3).map((r) => <span key={r} className="chip chip--glass">{r}</span>)}
      </div>
    </div>
  );
}
