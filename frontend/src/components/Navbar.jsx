import { useEffect, useState } from 'react';
import { Icon } from './Icons.jsx';
import { resumeUrl } from '../api.js';

export default function Navbar({ profile, sections }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const links = sections.filter((s) => s.showInNav);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = [...links.map((l) => l.slug), 'contact'];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [links]);

  const initials = (profile?.fullName || '').split(' ').map((p) => p[0]).join('').slice(0, 2);

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#top" className="nav__logo" onClick={() => setOpen(false)}>
          <span className="nav__mark">{initials}</span>
          <span className="nav__name">{profile?.fullName}</span>
        </a>
        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((s) => (
            <a key={s.id} href={`#${s.slug}`} className={active === s.slug ? 'is-active' : ''} onClick={() => setOpen(false)}>{s.title}</a>
          ))}
          <a href="#contact" className={active === 'contact' ? 'is-active' : ''} onClick={() => setOpen(false)}>Contact</a>
          <a href={resumeUrl} className="btn btn--small btn--primary nav__cta" download>
            <Icon.Download width={16} height={16} /> Resume
          </a>
        </nav>
        <button className="nav__toggle" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? <Icon.Close /> : <Icon.Menu />}
        </button>
      </div>
    </header>
  );
}
