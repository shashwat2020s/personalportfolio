import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, applyTheme, auth } from '../api.js';
import Dashboard from './Dashboard.jsx';
import Login from './Login.jsx';
import ProfileEditor from './ProfileEditor.jsx';
import SectionsManager from './SectionsManager.jsx';
import ResumeManager from './ResumeManager.jsx';
import Messages from './Messages.jsx';

const TABS = [
  ['dashboard', 'Dashboard'],
  ['sections', 'Sections'],
  ['profile', 'Profile'],
  ['resume', 'Resume'],
  ['messages', 'Messages'],
];

export default function AdminApp() {
  const [loggedIn, setLoggedIn] = useState(Boolean(auth.token));
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [unread, setUnread] = useState(0);

  const notify = useCallback((msg, type = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.title = 'Admin | Portfolio';
    api.profile().then((p) => applyTheme(p.accentTheme)).catch(() => {});
    const onLogout = () => setLoggedIn(false);
    window.addEventListener('portfolio:logout', onLogout);
    return () => window.removeEventListener('portfolio:logout', onLogout);
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    api.admin.messages().then((m) => setUnread(m.filter((x) => !x.seen).length)).catch(() => {});
  }, [loggedIn, tab]);

  if (!loggedIn) return <div className="admin"><Login onLogin={() => setLoggedIn(true)} /></div>;

  return (
    <div className="admin">
      <header className="admin__top">
        <div className="container admin__top-inner">
          <span className="admin__brand"><span className="gradient-text">Portfolio</span> Admin</span>
          <nav className="admin__tabs">
            {TABS.map(([key, label]) => (
              <button key={key} className={`admin__tab ${tab === key ? 'is-active' : ''}`} onClick={() => setTab(key)}>
                {label}{key === 'messages' && unread > 0 && <span className="admin__badge">{unread}</span>}
              </button>
            ))}
          </nav>
          <div className="admin__actions">
            <Link to="/" target="_blank" className="btn btn--small btn--ghost">View site ↗</Link>
            <button className="btn btn--small btn--ghost" onClick={() => { auth.clear(); setLoggedIn(false); }}>Log out</button>
          </div>
        </div>
      </header>
      <main className="container admin__body">
        {tab === 'dashboard' && <Dashboard notify={notify} goTo={setTab} />}
        {tab === 'sections' && <SectionsManager notify={notify} />}
        {tab === 'profile' && <ProfileEditor notify={notify} />}
        {tab === 'resume' && <ResumeManager notify={notify} />}
        {tab === 'messages' && <Messages notify={notify} onChange={setUnread} />}
      </main>
      {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
