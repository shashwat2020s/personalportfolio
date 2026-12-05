import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { Icon } from '../components/Icons.jsx';
import { sectionTypeHelp } from '../sections/registry.js';

const EMPTY_SECTION = { title: '', subtitle: '', slug: '', type: 'CARDS', content: '', visible: true, showInNav: true, items: [] };
const EMPTY_ITEM = { title: '', subtitle: '', period: '', location: '', description: '', tags: '', linkUrl: '', linkLabel: '', imageUrl: '', highlight: '' };

/** Which item fields matter for each layout (the rest are hidden to keep the form short). */
const ITEM_FIELDS = {
  TEXT: ['title', 'highlight', 'description'],
  TIMELINE: ['title', 'subtitle', 'period', 'location', 'highlight', 'description', 'tags', 'linkUrl', 'linkLabel'],
  SKILLS: ['title', 'subtitle', 'tags'],
  PROJECTS: ['title', 'subtitle', 'highlight', 'description', 'tags', 'linkUrl', 'linkLabel', 'imageUrl'],
  CARDS: ['title', 'subtitle', 'period', 'description', 'tags', 'linkUrl', 'linkLabel', 'imageUrl'],
  STATS: ['highlight', 'title', 'subtitle'],
  QUOTES: ['description', 'title', 'subtitle', 'imageUrl', 'linkUrl', 'linkLabel'],
};

const FIELD_LABELS = {
  title: ['Title'],
  subtitle: ['Subtitle', 'company, issuer, tagline'],
  period: ['Period', 'e.g. 08/2024 - Present'],
  location: ['Location'],
  highlight: ['Highlight', 'badge or stat value, e.g. 20+ / CGPA 7.8 / Featured'],
  description: ['Description', 'one bullet point per line (the quote text for testimonials)'],
  tags: ['Tags', 'comma separated'],
  linkUrl: ['Link URL'],
  linkLabel: ['Link label', 'e.g. GitHub, Live demo'],
  imageUrl: ['Image URL'],
};

export default function SectionsManager({ notify }) {
  const [sections, setSections] = useState(null);
  const [types, setTypes] = useState(Object.keys(sectionTypeHelp));
  const [editing, setEditing] = useState(null); // section id or 'new'
  const [open, setOpen] = useState(null); // section id whose items are expanded

  const load = useCallback(() => api.admin.sections().then(setSections).catch((e) => notify(e.message, 'error')), [notify]);
  useEffect(() => { load(); api.admin.sectionTypes().then(setTypes).catch(() => {}); }, [load]);

  const run = async (fn, okMsg) => {
    try { await fn(); if (okMsg) notify(okMsg); await load(); return true; }
    catch (e) { notify(e.message, 'error'); return false; }
  };

  const move = (idx, dir) => {
    const ids = sections.map((s) => s.id);
    [ids[idx], ids[idx + dir]] = [ids[idx + dir], ids[idx]];
    run(() => api.admin.reorderSections(ids));
  };

  if (!sections) return <div className="loader" />;

  return (
    <div className="glass panel">
      <div className="panel__head">
        <div>
          <h2>Sections</h2>
          <p className="hint">Add, reorder, hide or edit any part of your site. Changes go live immediately.</p>
        </div>
        <button className="btn btn--primary btn--small" onClick={() => setEditing('new')}><Icon.Plus width={16} height={16} /> New section</button>
      </div>

      {editing === 'new' && (
        <SectionForm initial={EMPTY_SECTION} types={types} onCancel={() => setEditing(null)}
          onSave={async (s) => { if (await run(() => api.admin.createSection(s), 'Section created')) setEditing(null); }} />
      )}

      {sections.map((s, idx) => (
        <div key={s.id} className={`glass sec-row ${s.visible ? '' : 'sec-row--hidden'}`}>
          <div className="sec-row__head">
            <div className="admin__actions">
              <button className="icon-btn" title="Move up" disabled={idx === 0} onClick={() => move(idx, -1)}><Icon.Up width={16} height={16} /></button>
              <button className="icon-btn" title="Move down" disabled={idx === sections.length - 1} onClick={() => move(idx, 1)}><Icon.Down width={16} height={16} /></button>
            </div>
            <div className="sec-row__title">
              <strong>{s.title}</strong>
              <span>#{s.slug} · {s.items.length} item{s.items.length === 1 ? '' : 's'}{s.showInNav ? '' : ' · not in navbar'}</span>
            </div>
            <span className="type-badge">{s.type}</span>
            <div className="admin__actions">
              <button className="icon-btn" title={s.visible ? 'Hide' : 'Show'}
                onClick={() => run(() => api.admin.updateSection(s.id, { ...s, visible: !s.visible }), s.visible ? 'Section hidden' : 'Section visible')}>
                {s.visible ? <Icon.Eye width={16} height={16} /> : <Icon.EyeOff width={16} height={16} />}
              </button>
              <button className="icon-btn" title="Edit section" onClick={() => setEditing(editing === s.id ? null : s.id)}><Icon.Edit width={16} height={16} /></button>
              <button className="icon-btn icon-btn--danger" title="Delete section"
                onClick={() => window.confirm(`Delete "${s.title}" and all its items?`) && run(() => api.admin.deleteSection(s.id), 'Section deleted')}>
                <Icon.Trash width={16} height={16} />
              </button>
              <button className="btn btn--small btn--ghost" onClick={() => setOpen(open === s.id ? null : s.id)}>
                {open === s.id ? 'Close items' : 'Items'}
              </button>
            </div>
          </div>

          {editing === s.id && (
            <SectionForm initial={s} types={types} onCancel={() => setEditing(null)}
              onSave={async (data) => { if (await run(() => api.admin.updateSection(s.id, data), 'Section saved')) setEditing(null); }} />
          )}

          {open === s.id && <ItemsManager section={s} run={run} />}
        </div>
      ))}
    </div>
  );
}

function SectionForm({ initial, types, onSave, onCancel }) {
  const [s, setS] = useState(initial);
  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); onSave(s); }}>
      <div className="form-grid">
        <label>Title<input required value={s.title} onChange={set('title')} placeholder="e.g. Achievements" /></label>
        <label>Eyebrow / subtitle<input value={s.subtitle || ''} onChange={set('subtitle')} placeholder="Small text above the title" /></label>
        <label>
          <span>Layout type</span>
          <select value={s.type} onChange={set('type')}>{types.map((t) => <option key={t}>{t}</option>)}</select>
          <span className="hint">{sectionTypeHelp[s.type]}</span>
        </label>
        <label>
          <span>URL anchor <span className="hint">· optional, made from the title</span></span>
          <input value={s.slug || ''} onChange={set('slug')} placeholder="achievements" />
        </label>
        {s.type === 'TEXT' && (
          <label className="full">Content<textarea rows={6} value={s.content || ''} onChange={set('content')} placeholder="Leave a blank line between paragraphs" /></label>
        )}
        <label className="check"><input type="checkbox" checked={s.visible} onChange={set('visible')} /> Visible on site</label>
        <label className="check"><input type="checkbox" checked={s.showInNav} onChange={set('showInNav')} /> Show in navbar</label>
      </div>
      <div className="admin__actions">
        <button className="btn btn--primary btn--small">Save section</button>
        <button type="button" className="btn btn--ghost btn--small" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function ItemsManager({ section, run }) {
  const [editing, setEditing] = useState(null); // item id or 'new'
  const items = section.items;

  const move = (idx, dir) => {
    const ids = items.map((i) => i.id);
    [ids[idx], ids[idx + dir]] = [ids[idx + dir], ids[idx]];
    run(() => api.admin.reorderItems(section.id, ids));
  };

  return (
    <div className="items">
      {items.map((it, idx) => (
        <div key={it.id}>
          <div className="item-row">
            <div className="admin__actions">
              <button className="icon-btn" disabled={idx === 0} onClick={() => move(idx, -1)}><Icon.Up width={14} height={14} /></button>
              <button className="icon-btn" disabled={idx === items.length - 1} onClick={() => move(idx, 1)}><Icon.Down width={14} height={14} /></button>
            </div>
            <div className="item-row__text">
              <strong>{it.highlight && section.type === 'STATS' ? `${it.highlight} · ` : ''}{it.title || '(untitled)'}</strong>
              <span>{[it.subtitle, it.period, it.tags].filter(Boolean).join(' · ')}</span>
            </div>
            <button className="icon-btn" title="Edit" onClick={() => setEditing(editing === it.id ? null : it.id)}><Icon.Edit width={14} height={14} /></button>
            <button className="icon-btn icon-btn--danger" title="Delete"
              onClick={() => window.confirm(`Delete "${it.title}"?`) && run(() => api.admin.deleteItem(it.id), 'Item deleted')}>
              <Icon.Trash width={14} height={14} />
            </button>
          </div>
          {editing === it.id && (
            <ItemForm type={section.type} initial={it} onCancel={() => setEditing(null)}
              onSave={async (data) => { if (await run(() => api.admin.updateItem(it.id, data), 'Item saved')) setEditing(null); }} />
          )}
        </div>
      ))}
      {editing === 'new' ? (
        <ItemForm type={section.type} initial={EMPTY_ITEM} onCancel={() => setEditing(null)}
          onSave={async (data) => { if (await run(() => api.admin.addItem(section.id, data), 'Item added')) setEditing(null); }} />
      ) : (
        <div><button className="btn btn--small btn--ghost" onClick={() => setEditing('new')}><Icon.Plus width={14} height={14} /> Add item</button></div>
      )}
    </div>
  );
}

function ItemForm({ type, initial, onSave, onCancel }) {
  const [it, setIt] = useState({ ...EMPTY_ITEM, ...initial });
  const fields = ITEM_FIELDS[type] || Object.keys(FIELD_LABELS);

  return (
    <form className="editor" style={{ marginTop: 8 }} onSubmit={(e) => { e.preventDefault(); onSave(it); }}>
      <div className="form-grid">
        {fields.map((f) => {
          const [label, hint] = FIELD_LABELS[f];
          const wide = f === 'description' || f === 'tags';
          return (
            <label key={f} className={wide ? 'full' : ''}>
              <span>{label} {hint && <span className="hint">· {hint}</span>}</span>
              {f === 'description'
                ? <textarea rows={5} value={it[f] || ''} onChange={(e) => setIt({ ...it, [f]: e.target.value })} />
                : <input value={it[f] || ''} onChange={(e) => setIt({ ...it, [f]: e.target.value })} />}
            </label>
          );
        })}
      </div>
      <div className="admin__actions">
        <button className="btn btn--primary btn--small">Save item</button>
        <button type="button" className="btn btn--ghost btn--small" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
