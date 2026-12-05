import { useState } from 'react';
import Reveal from './Reveal.jsx';
import { Icon } from './Icons.jsx';
import { api, resumeUrl } from '../api.js';

/** Lets a long email wrap after the @ on small screens instead of mid-word. */
const breakAtSign = (email) => {
  const at = email.indexOf('@');
  return at < 0 ? email : <>{email.slice(0, at + 1)}<wbr />{email.slice(at + 1)}</>;
};

export default function Contact({ profile, index }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ state: 'idle', msg: '' });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending', msg: '' });
    try {
      await api.contact(form);
      setForm({ name: '', email: '', message: '' });
      setStatus({ state: 'ok', msg: "Thanks! Your message is in. I'll get back to you soon." });
    } catch (err) {
      setStatus({ state: 'error', msg: err.message });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked: the mailto link still works */ }
  };

  return (
    <section id="contact" className="section section--contact">
      <div className="container">
        <Reveal className="section__head">
          <span className="section__index mono">{String(index + 1).padStart(2, '0')}.</span>
          <div>
            <p className="section__eyebrow">What's next?</p>
            <h2 className="section__title">Get In Touch</h2>
          </div>
          <span className="section__line" />
        </Reveal>

        <div className="contact-grid">
          <Reveal className="contact-info">
            <h3 className="contact-info__title">Let's build something <span className="gradient-text">great</span> together.</h3>
            <p className="muted">Have a role, a project or just want to say hi? My inbox is always open.</p>
            <div className="contact-info__list">
              {profile.email && (
                <div className="contact-row-wrap">
                  <a href={`mailto:${profile.email}`} className="glass contact-row"><Icon.Mail /><span>{breakAtSign(profile.email)}</span></a>
                  <button type="button" className="copy-btn" onClick={copyEmail} aria-label="Copy email">
                    {copied ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
              )}
              {profile.phone && <a href={`tel:${profile.phone.replace(/\s/g, '')}`} className="glass contact-row"><Icon.Phone /><span>{profile.phone}</span></a>}
              {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="glass contact-row"><Icon.LinkedIn /><span>LinkedIn</span></a>}
              {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="glass contact-row"><Icon.GitHub /><span>GitHub</span></a>}
            </div>
            <a href={resumeUrl} className="btn btn--primary btn--glow" download><Icon.Download /> Download Resume</a>
          </Reveal>

          <Reveal delay={120} as="form" className="glass contact-form" onSubmit={submit}>
            <label>Name<input required maxLength={120} value={form.name} onChange={set('name')} placeholder="Your name" /></label>
            <label>Email<input required type="email" maxLength={200} value={form.email} onChange={set('email')} placeholder="you@company.com" /></label>
            <label>Message<textarea required rows={5} maxLength={5000} value={form.message} onChange={set('message')} placeholder="Tell me about your project or role..." /></label>
            <button className="btn btn--primary" disabled={status.state === 'sending'}>
              {status.state === 'sending' ? 'Sending...' : <>Send Message <Icon.Send width={16} height={16} /></>}
            </button>
            {status.msg && <p className={`form-status form-status--${status.state}`}>{status.msg}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
