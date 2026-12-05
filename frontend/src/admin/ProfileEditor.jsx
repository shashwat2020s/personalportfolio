import { useEffect, useState } from 'react';
import { api, applyTheme, photoUrl, THEMES } from '../api.js';

const FIELDS = [
  ['fullName', 'Full name'],
  ['headline', 'Headline', 'Your current title, e.g. Software Developer'],
  ['roles', 'Typing roles', 'Comma separated, cycled in the hero', true],
  ['tagline', 'Tagline', 'Short intro under your name', true, true],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['location', 'Location'],
  ['avatarUrl', 'Photo URL', 'Optional: or upload a photo above'],
  ['linkedinUrl', 'LinkedIn URL'],
  ['githubUrl', 'GitHub URL'],
];

export default function ProfileEditor({ notify }) {
  const [p, setP] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { api.profile().then(setP).catch((e) => notify(e.message, 'error')); }, [notify]);

  if (!p) return <div className="loader" />;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { setP(await api.admin.saveProfile(p)); notify('Profile saved'); }
    catch (err) { notify(err.message, 'error'); }
    finally { setSaving(false); }
  };

  const pickTheme = (id) => { setP({ ...p, accentTheme: id }); applyTheme(id); };

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.admin.uploadPhoto(file);
      setP({ ...p, photoVersion: res.photoVersion });
      notify('Photo uploaded: it now shows in the hero');
    } catch (err) { notify(err.message, 'error'); }
    finally { setUploading(false); }
  };

  const removePhoto = async () => {
    if (!window.confirm('Remove your photo? The hero will show the code card again.')) return;
    try { await api.admin.deletePhoto(); setP({ ...p, photoVersion: null }); notify('Photo removed'); }
    catch (err) { notify(err.message, 'error'); }
  };

  return (
    <form className="glass panel" onSubmit={save}>
      <div className="panel__head"><h2>Profile &amp; look</h2></div>

      <div>
        <p style={{ marginBottom: 10 }}><strong>Colour theme</strong> <span className="hint">· previews here, saved with "Save profile"</span></p>
        <div className="themes">
          {THEMES.map((t) => (
            <button type="button" key={t.id} className={`theme-swatch ${p.accentTheme === t.id ? 'is-active' : ''}`} onClick={() => pickTheme(t.id)}>
              <span className="theme-swatch__dots">{t.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p style={{ marginBottom: 10 }}><strong>Profile photo</strong> <span className="hint">· JPG, PNG or WEBP, max 5 MB. Replaces the code card in the hero.</span></p>
        <div className="photo-row">
          {p.photoVersion
            ? <img className="photo-preview" src={photoUrl(p.photoVersion)} alt="Your photo" />
            : <span className="photo-empty">No photo</span>}
          <label className="btn btn--small btn--ghost" style={{ display: 'inline-flex' }}>
            {uploading ? 'Uploading...' : p.photoVersion ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={upload} disabled={uploading} />
          </label>
          {p.photoVersion && <button type="button" className="btn btn--small btn--danger" onClick={removePhoto}>Remove</button>}
        </div>
      </div>

      <div className="form-grid">
        {FIELDS.map(([key, label, hint, full, area]) => (
          <label key={key} className={full ? 'full' : ''}>
            <span>{label} {hint && <span className="hint">· {hint}</span>}</span>
            {area
              ? <textarea rows={3} value={p[key] || ''} onChange={(e) => setP({ ...p, [key]: e.target.value })} />
              : <input value={p[key] || ''} required={key === 'fullName'} onChange={(e) => setP({ ...p, [key]: e.target.value })} />}
          </label>
        ))}
        <label className="check full">
          <input type="checkbox" checked={p.availableForWork} onChange={(e) => setP({ ...p, availableForWork: e.target.checked })} />
          Show "Open to opportunities" badge
        </label>
      </div>
      <div><button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button></div>
    </form>
  );
}
