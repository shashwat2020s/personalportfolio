import { useEffect, useRef, useState } from 'react';
import Reveal from '../components/Reveal.jsx';

export default function StatsSection({ section }) {
  return (
    <div className="stats-grid">
      {section.items.map((it, i) => (
        <Reveal key={it.id} delay={i * 90} className="glass stat">
          <CountUp value={it.highlight || ''} />
          <p>{it.title}</p>
          {it.subtitle && <span className="muted">{it.subtitle}</span>}
        </Reveal>
      ))}
    </div>
  );
}

/** Animates the numeric part of values like "20+", "100%" or "4.5k". */
function CountUp({ value }) {
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  const ref = useRef(null);
  const [n, setN] = useState(0);
  const target = match ? parseFloat(match[2]) : 0;
  const decimals = match && match[2].includes('.') ? match[2].split('.')[1].length : 0;

  useEffect(() => {
    if (!match || !ref.current) return undefined;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1400);
        setN(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!match) return <strong className="stat__value gradient-text">{value}</strong>;
  return (
    <strong ref={ref} className="stat__value gradient-text">
      {match[1]}{n.toFixed(decimals)}{match[3]}
    </strong>
  );
}
