import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Icon } from '../components/Icons.jsx';

export default function Messages({ notify, onChange }) {
  const [list, setList] = useState(null);

  const load = () => api.admin.messages().then((m) => { setList(m); onChange(m.filter((x) => !x.seen).length); })
    .catch((e) => notify(e.message, 'error'));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const seen = async (id) => { await api.admin.markSeen(id); load(); };
  const remove = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    await api.admin.deleteMessage(id); notify('Message deleted'); load();
  };

  if (!list) return <div className="loader" />;
  return (
    <div className="glass panel">
      <div className="panel__head"><h2>Messages from the contact form</h2><span className="muted">{list.length} total</span></div>
      {list.length === 0 && <p className="muted">No messages yet.</p>}
      {list.map((m) => (
        <div key={m.id} className={`glass msg ${m.seen ? '' : 'msg--new'}`}>
          <div className="msg__head">
            <div>
              <strong>{m.name}</strong> · <a className="accent" href={`mailto:${m.email}`}>{m.email}</a>
              <div className="hint">{new Date(m.createdAt).toLocaleString()}</div>
            </div>
            <div className="admin__actions">
              {!m.seen && <button className="btn btn--small btn--ghost" onClick={() => seen(m.id)}>Mark read</button>}
              <button className="icon-btn icon-btn--danger" title="Delete" onClick={() => remove(m.id)}><Icon.Trash width={16} height={16} /></button>
            </div>
          </div>
          <p>{m.message}</p>
        </div>
      ))}
    </div>
  );
}
