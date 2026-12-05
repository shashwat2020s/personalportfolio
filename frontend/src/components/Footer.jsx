import { Icon } from './Icons.jsx';

export default function Footer({ profile }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>© {new Date().getFullYear()} {profile.fullName}. Built with React, Spring Boot &amp; PostgreSQL.</p>
        <div className="footer__links">
          {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon.GitHub /></a>}
          {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon.LinkedIn /></a>}
          {profile.email && <a href={`mailto:${profile.email}`} aria-label="Email"><Icon.Mail /></a>}
        </div>
      </div>
    </footer>
  );
}
