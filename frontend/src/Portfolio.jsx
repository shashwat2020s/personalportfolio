import { useEffect, useState } from 'react';
import { api, applyTheme } from './api.js';
import ScrollExtras from './components/ScrollExtras.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import SectionShell from './sections/SectionShell.jsx';
import { sectionRenderers } from './sections/registry.js';

export default function Portfolio() {
  const [profile, setProfile] = useState(null);
  const [sections, setSections] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.profile(), api.sections()])
      .then(([p, s]) => {
        setProfile(p);
        setSections(s);
        applyTheme(p.accentTheme);
        document.title = `${p.fullName} | ${p.headline}`;
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    // Count one visit per browser session for the admin dashboard.
    if (!sessionStorage.getItem('portfolio_visited')) {
      sessionStorage.setItem('portfolio_visited', '1');
      api.trackVisit();
    }
  }, []);

  useEffect(() => {
    const move = (e) => {
      document.documentElement.style.setProperty('--cx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--cy', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  if (error) {
    return (
      <div className="screen-center">
        <div className="glass error-card">
          <h2>Can't reach the server</h2>
          <p className="muted">{error}</p>
          <p className="muted">Make sure the Spring Boot API is running on port 8081.</p>
        </div>
      </div>
    );
  }
  if (!profile) return <div className="screen-center"><div className="loader" /></div>;

  return (
    <>
      <Backdrop />
      <ScrollExtras />
      <Navbar profile={profile} sections={sections} />
      <main>
        <Hero profile={profile} />
        {sections.map((s, i) => {
          const Renderer = sectionRenderers[s.type];
          if (!Renderer) return null;
          return (
            <SectionShell key={s.id} section={s} index={i}>
              <Renderer section={s} />
            </SectionShell>
          );
        })}
        <Contact profile={profile} index={sections.length} />
      </main>
      <Footer profile={profile} />
    </>
  );
}

function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="orb orb--1" />
      <div className="orb orb--2" />
      <div className="orb orb--3" />
      <div className="grid-bg" />
      <div className="cursor-glow" />
      <div className="noise" />
    </div>
  );
}
