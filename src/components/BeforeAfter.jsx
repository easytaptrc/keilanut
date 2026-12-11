// Comparador antes / después (se arrastra) y carrusel de resultados de pacientes.
import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/utils';

export function BeforeAfter({ before, after, labels = ['Antes', 'Después'] }) {
  const [pos, setPos] = useState(50);
  const box = useRef(null);
  const drag = useRef(false);
  const move = (clientX) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div className="ba" ref={box}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); move(e.clientX); }}
      onPointerMove={(e) => drag.current && move(e.clientX)}
      onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
      <img className="ba-img" src={after} alt={labels[1]} draggable={false} />
      <div className="ba-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img className="ba-img" src={before} alt={labels[0]} draggable={false} />
      </div>
      <span className="ba-tag l">{labels[0]}</span>
      <span className="ba-tag r">{labels[1]}</span>
      <div className="ba-handle" style={{ left: `${pos}%` }} aria-hidden><span>⟷</span></div>
      <input className="ba-range" type="range" min="0" max="100" value={Math.round(pos)} onChange={(e) => setPos(Number(e.target.value))} aria-label="Comparar antes y después" />
    </div>
  );
}

/** Varios resultados con puntos para cambiar (avanza solo cada 7 s si no se toca) */
export function ResultsCarousel({ list, empty }) {
  const [i, setI] = useState(0);
  const touched = useRef(false);
  useEffect(() => {
    if (list.length < 2) return undefined;
    const t = setInterval(() => { if (!touched.current) setI((x) => (x + 1) % list.length); }, 7000);
    return () => clearInterval(t);
  }, [list.length]);
  if (!list.length) return <div className="ba-empty">{empty}</div>;
  const r = list[Math.min(i, list.length - 1)];
  return (
    <div className="results-carousel" onPointerDown={() => { touched.current = true; }}>
      <BeforeAfter key={r.id} before={r.before} after={r.after} />
      {(r.caption || r.detail) && <div className="ba-caption"><b>{r.caption}</b>{r.detail && <span>{r.detail}</span>}</div>}
      {list.length > 1 && (
        <div className="ba-dots">
          {list.map((x, k) => <button key={x.id} type="button" className={cx(k === i && 'on')} onClick={() => { touched.current = true; setI(k); }} aria-label={`Resultado ${k + 1}`} />)}
        </div>
      )}
    </div>
  );
}
