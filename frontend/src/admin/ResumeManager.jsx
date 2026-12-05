import { useEffect, useState } from 'react';
import { api, resumeUrl } from '../api.js';
import { Icon } from '../components/Icons.jsx';

export default function ResumeManager({ notify }) {
  const [info, setInfo] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.resumeInfo().then(setInfo).catch((e) => notify(e.message, 'error')); }, [notify]);

  const upload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    try { setInfo(await api.admin.uploadResume(file)); setFile(null); e.target.reset(); notify('Resume replaced'); }
    catch (err) { notify(err.message, 'error'); }
    finally { setBusy(false); }
  };

  return (
    <form className="glass panel" onSubmit={upload}>
      <div className="panel__head"><h2>Resume</h2></div>
      {info?.available ? (
        <p className="muted">
          Current file: <strong style={{ color: 'var(--text)' }}>{info.fileName}</strong> · {(info.sizeBytes / 1024).toFixed(0)} KB
          · uploaded {new Date(info.uploadedAt).toLocaleString()}
        </p>
      ) : <p className="muted">No resume uploaded yet.</p>}
      {info?.available && <div><a href={resumeUrl} className="btn btn--small btn--ghost" download><Icon.Download width={16} height={16} /> Download current</a></div>}
      <label>
        <span>Upload a new resume <span className="hint">· PDF, max 10 MB. It replaces the current one everywhere on the site.</span></span>
        <input type="file" accept="application/pdf,.pdf,.doc,.docx" onChange={(e) => setFile(e.target.files[0])} />
      </label>
      <div><button className="btn btn--primary" disabled={!file || busy}>{busy ? 'Uploading...' : 'Upload'}</button></div>
    </form>
  );
}
