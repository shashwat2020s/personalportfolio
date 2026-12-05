import { useState } from 'react';
import { api, auth } from '../api.js';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.login(username, password);
      auth.set(res.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen-center">
      <form className="glass login" onSubmit={submit}>
        <h1>Welcome back <span className="gradient-text">👋</span></h1>
        <p className="muted">Sign in to edit your portfolio.</p>
        <label>Username<input autoFocus required value={username} onChange={(e) => setUsername(e.target.value)} /></label>
        <label>Password<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn btn--primary" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        {error && <p className="form-status form-status--error">{error}</p>}
      </form>
    </div>
  );
}
