import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard({ notify, goTo }) {
  const [s, setS] = useState(null);

  useEffect(() => { api.admin.stats().then(setS).catch((e) => notify(e.message, 'error')); }, [notify]);

  if (!s) return <div className="loader" />;

  const tiles = [
    ['Total visits', s.totalVisits, `${s.visitsToday} today`],
    ['Resume downloads', s.totalDownloads, `${s.downloadsToday} today`],
    ['Messages', s.totalMessages, s.unreadMessages ? `${s.unreadMessages} unread` : 'all read', 'messages'],
    ['Content', s.sections, `sections · ${s.items} items`, 'sections'],
  ];

  return (
    <>
      <div className="glass panel">
        <div className="panel__head">
          <div>
            <h2>Dashboard</h2>
            <p className="hint">Visits are counted once per browser session. No personal data is stored.</p>
          </div>
        </div>
        <div className="dash-tiles">
          {tiles.map(([label, value, sub, tab]) => (
            <div key={label} className="glass dash-tile" style={tab ? { cursor: 'pointer' } : undefined} onClick={tab ? () => goTo(tab) : undefined}>
              <span className="dash-tile__label">{label}</span>
              <span className="dash-tile__value">{value.toLocaleString()}</span>
              <span className="dash-tile__sub">{sub}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="dash-charts">
        <BarChart title="Visits · last 14 days" days={s.days} field="visits" unit="visit" />
        <BarChart title="Resume downloads · last 14 days" days={s.days} field="downloads" unit="download" barClass="chart__bar--dl" />
      </div>
    </>
  );
}

function BarChart({ title, days, field, unit, barClass = '' }) {
  const max = Math.max(1, ...days.map((d) => d[field]));
  const total = days.reduce((sum, d) => sum + d[field], 0);
  const fmt = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <div className="glass chart">
      <h3>{title}</h3>
      {total === 0 && <p className="chart__empty">No {unit}s yet. They'll show up here as people use your site.</p>}
      <div className="chart__plot" role="img" aria-label={`${title}: ${total} in total`}>
        {days.map((d) => (
          <div key={d.date} className="chart__col">
            <div className={`chart__bar ${barClass}`} style={{ height: `${(d[field] / max) * 100}%` }} />
            <span className="chart__tip">{fmt(d.date)}: {d[field]} {unit}{d[field] === 1 ? '' : 's'}</span>
          </div>
        ))}
      </div>
      <div className="chart__axis"><span>{fmt(days[0].date)}</span><span>Today</span></div>
    </div>
  );
}
