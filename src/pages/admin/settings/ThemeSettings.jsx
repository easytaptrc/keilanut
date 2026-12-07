// Colores de todo el sitio y la app: paletas listas, colores base y ajustes finos, con vista previa en vivo.
import { useEffect, useRef, useState } from 'react';
import { Badge, Field, Icon, useToast } from '../../../components/ui';
import { BASE_FIELDS, PRESETS, TOKENS, applyTheme, contrast, deriveTheme, isHex } from '../../../lib/theme';
import { cx } from '../../../lib/utils';
import { SaveBar, savePart } from './shared';

function ColorInput({ value, onChange, label }) {
  const [txt, setTxt] = useState(value);
  useEffect(() => setTxt(value), [value]);
  return (
    <div className="color-input">
      <input type="color" value={isHex(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={label} />
      <input className="input sm" value={txt} maxLength={7} aria-label={`${label} (código)`}
        onChange={(e) => { const v = e.target.value.trim(); setTxt(v); if (isHex(v)) onChange(v.toLowerCase()); }}
        onBlur={() => setTxt(value)} />
    </div>
  );
}

export default function ThemeSettings({ pub }) {
  const toast = useToast();
  const [draft, setDraft] = useState(() => ({ base: deriveTheme(pub.theme).base, overrides: { ...(pub.theme?.overrides || {}) } }));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const saved = useRef(pub.theme || null);
  const { tokens } = deriveTheme(draft);

  // Vista previa en vivo mientras editas; al salir sin guardar regresa a lo guardado
  useEffect(() => { applyTheme(tokens, { remember: false }); }, [JSON.stringify(tokens)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => applyTheme(deriveTheme(saved.current).tokens), []);

  const setBase = (k, v) => { setDraft((d) => ({ ...d, base: { ...d.base, [k]: v } })); setDirty(true); };
  const setOverride = (k, v) => { setDraft((d) => ({ ...d, overrides: { ...d.overrides, [k]: v } })); setDirty(true); };
  const clearOverride = (k) => { setDraft((d) => { const o = { ...d.overrides }; delete o[k]; return { ...d, overrides: o }; }); setDirty(true); };
  const preset = (key) => { setDraft({ base: { ...PRESETS[key].base }, overrides: {} }); setDirty(true); };

  const checks = [
    ['Letra blanca sobre el color principal', contrast('#ffffff', tokens.wine)],
    ['Letra blanca sobre el verde', contrast('#ffffff', tokens.sage)],
    ['Texto sobre el fondo', contrast(tokens.ink, tokens.bg)],
    ['Textos pequeños de acento sobre el fondo', contrast(tokens.rose, tokens.bg)],
  ];

  const save = async () => {
    setBusy(true);
    try {
      const theme = { base: draft.base, overrides: Object.fromEntries(Object.entries(draft.overrides).filter(([, v]) => isHex(v))) };
      await savePart('public', { theme });
      saved.current = theme;
      applyTheme(deriveTheme(theme).tokens);
      setDirty(false); toast('Colores guardados: ya se ven en todo el sitio y la app', 'ok');
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="notice small">Los cambios se ven <b>en vivo</b> mientras eliges. Se aplican a todo: sitio, reservaciones, app del paciente, recepción y tu panel. Si sales sin guardar, regresa a como estaba. (Los planes con tu diseño de PDF conservan sus propios colores.)</div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Paletas listas</h4>
        <div className="preset-list">
          {Object.entries(PRESETS).map(([k, p]) => (
            <button type="button" key={k} className={cx('preset', JSON.stringify(p.base) === JSON.stringify(draft.base) && !Object.keys(draft.overrides).length && 'on')} onClick={() => preset(k)}>
              <span className="swatches">{Object.values(p.base).map((c, i) => <i key={i} style={{ background: c }} />)}</span>
              <span className="small">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Colores base</h4>
        <p className="tiny muted" style={{ margin: 0 }}>Con estos 6 colores se calculan solos los demás tonos (más claros y más oscuros).</p>
        <div className="grid g2">
          {BASE_FIELDS.map(([k, label, hint]) => (
            <Field key={k} label={label} hint={hint}><ColorInput label={label} value={draft.base[k]} onChange={(v) => setBase(k, v)} /></Field>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Vista previa</h4>
        <div className="theme-preview">
          <div className="eyebrow">Texto de acento</div>
          <h3 style={{ margin: 0 }}>Título de ejemplo</h3>
          <p className="small muted" style={{ margin: 0 }}>Texto secundario para descripciones.</p>
          <div className="row">
            <button type="button" className="btn sm">Botón principal</button>
            <button type="button" className="btn sage sm">Botón verde</button>
            <button type="button" className="btn light sm">Botón claro</button>
          </div>
          <div className="row"><Badge tone="ok">Correcto</Badge><Badge tone="warn">Atención</Badge><Badge tone="danger">Alerta</Badge><Badge tone="info">Info</Badge><Badge tone="sage">Etiqueta</Badge></div>
          <div className="notice small">Así se ven las notas y avisos.</div>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          {checks.map(([l, c]) => (
            <div key={l} className="tiny row nowrap" style={{ gap: 8 }}>
              <Badge tone={c >= 4.5 ? 'ok' : c >= 3 ? 'warn' : 'danger'}>{c}:1</Badge>
              <span>{l}{c < 4.5 ? ' — poco contraste, puede costar leerse' : ''}</span>
            </div>
          ))}
        </div>
      </div>

      <details className="card stack">
        <summary className="row between" style={{ cursor: 'pointer' }}><h4 style={{ margin: 0 }}>Ajustes finos (cada tono)</h4><span className="tiny muted">opcional</span></summary>
        <p className="tiny muted" style={{ margin: 0 }}>Cambia un tono en particular. Los marcados con ● los ajustaste tú; “auto” regresa al tono calculado.</p>
        <div className="token-grid">
          {Object.entries(TOKENS).map(([k, label]) => (
            <div key={k} className="token-row">
              <span className="small">{draft.overrides[k] ? '● ' : ''}{label}</span>
              <ColorInput label={label} value={tokens[k]} onChange={(v) => setOverride(k, v)} />
              {draft.overrides[k] ? <button type="button" className="btn link xs" onClick={() => clearOverride(k)}>auto</button> : <span />}
            </div>
          ))}
        </div>
      </details>

      <button type="button" className="btn link xs" style={{ alignSelf: 'flex-start' }} onClick={() => preset('coral')}><Icon name="x" size={12} /> Regresar a la paleta Coral · Candle · Leaf · Juniper</button>
      <SaveBar onSave={save} busy={busy} dirty={dirty} />
    </div>
  );
}
