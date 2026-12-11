// Colores y diseño: tipo de página de inicio, estilo de letra, logo, foto de portada, paletas, colores base,
// colores de los bloques y ajustes finos, con vista previa en vivo.
import { useEffect, useRef, useState } from 'react';
import { Badge, Field, Icon, useToast } from '../../../components/ui';
import { BASE_FIELDS, BLOCK_FIELDS, FONT_SETS, PRESETS, TOKENS, applyTheme, contrast, deriveTheme, isHex } from '../../../lib/theme';
import { DEFAULT_SITE } from '../../../lib/config';
import { cx } from '../../../lib/utils';
import { ImageSetting } from './SiteSettings';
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

const LAYOUTS = {
  bloques: { label: 'Bloques de color', hint: 'Portada oscura con tu logo o foto, cinta en movimiento, tarjetas de colores y antes y después de tus pacientes.' },
  clasico: { label: 'Clásico', hint: 'Portada clara centrada con monograma, tarjetas blancas y animaciones suaves.' },
};

export default function ThemeSettings({ pub }) {
  const toast = useToast();
  const initial = deriveTheme(pub.theme);
  const [draft, setDraft] = useState(() => ({ base: initial.base, blocks: initial.blocks, fonts: initial.fontsKey, overrides: { ...(pub.theme?.v === 2 ? pub.theme?.overrides || {} : {}) } }));
  const [layout, setLayout] = useState(pub.site?.layout || DEFAULT_SITE.layout);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const saved = useRef(pub.theme || null);
  const { tokens } = deriveTheme({ v: 2, ...draft });

  // Vista previa en vivo mientras editas; al salir sin guardar regresa a lo guardado
  useEffect(() => { applyTheme(tokens, { remember: false }); }, [JSON.stringify(tokens)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => applyTheme(deriveTheme(saved.current).tokens), []);

  const touch = () => setDirty(true);
  const setBase = (k, v) => { setDraft((d) => ({ ...d, base: { ...d.base, [k]: v } })); touch(); };
  const setBlock = (k, v) => { setDraft((d) => ({ ...d, blocks: { ...d.blocks, [k]: v } })); touch(); };
  const setOverride = (k, v) => { setDraft((d) => ({ ...d, overrides: { ...d.overrides, [k]: v } })); touch(); };
  const clearOverride = (k) => { setDraft((d) => { const o = { ...d.overrides }; delete o[k]; return { ...d, overrides: o }; }); touch(); };
  const preset = (key) => { const p = PRESETS[key]; setDraft({ base: { ...p.base }, blocks: { ...p.blocks }, fonts: p.fonts, overrides: {} }); touch(); };
  const isPreset = (p) => JSON.stringify(p.base) === JSON.stringify(draft.base) && JSON.stringify(p.blocks) === JSON.stringify(draft.blocks) && !Object.keys(draft.overrides).length;

  const checks = [
    ['Letra sobre el color principal', contrast('#ffffff', tokens.wine)],
    ['Texto sobre el fondo', contrast(tokens.ink, tokens.bg)],
    ['Texto sobre el bloque oscuro', contrast(tokens['on-dark'], tokens['block-dark'])],
    ['Texto sobre el bloque rojo', contrast(tokens['on-red'], tokens['block-red'])],
    ['Texto sobre el bloque azul', contrast(tokens['on-blue'], tokens['block-blue'])],
  ];

  const save = async () => {
    setBusy(true);
    try {
      const theme = { v: 2, base: draft.base, blocks: draft.blocks, fonts: draft.fonts, overrides: Object.fromEntries(Object.entries(draft.overrides).filter(([, v]) => isHex(v))) };
      await savePart('public', { theme, 'site.layout': layout });
      saved.current = theme;
      applyTheme(deriveTheme(theme).tokens);
      setDirty(false); toast('Diseño guardado: ya se ve en todo el sitio y la app', 'ok');
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="notice small">Los cambios de color y letra se ven <b>en vivo</b>. Se aplican a todo: sitio, reservaciones, app del paciente, recepción y tu panel. Si sales sin guardar, regresa a como estaba. (Los planes con tu diseño de PDF conservan sus colores.)</div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Diseño de la página de inicio</h4>
        <div className="preset-list">
          {Object.entries(LAYOUTS).map(([k, l]) => (
            <button type="button" key={k} className={cx('preset', layout === k && 'on')} onClick={() => { setLayout(k); touch(); }}>
              <b className="small">{l.label}</b><span className="tiny muted">{l.hint}</span>
            </button>
          ))}
        </div>
        <p className="tiny muted" style={{ margin: 0 }}>El diseño de la página se ve al guardar. Los textos de cada sección se cambian en <b>Sitio y contacto</b>; los antes y después en <b>Resultados</b>.</p>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Logo y foto de portada</h4>
        <ImageSetting imgKey="logo" label="Tu logo" hint="Aparece arriba en todas las páginas y en la portada si no subes foto. Mejor en PNG con fondo transparente." />
        <ImageSetting imgKey="hero" label="Foto de portada (opcional)" hint="Si la subes, reemplaza al logo dentro del arco de la portada. Recomendado: foto vertical." />
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Estilo de letra</h4>
        <div className="preset-list">
          {Object.entries(FONT_SETS).map(([k, f]) => (
            <button type="button" key={k} className={cx('preset', draft.fonts === k && 'on')} onClick={() => { setDraft((d) => ({ ...d, fonts: k })); touch(); }}>
              <span style={{ fontFamily: f.heading, fontWeight: f.weight, fontSize: '1.4rem', letterSpacing: f.spacing, lineHeight: 1 }}>Nutrición <i style={{ fontFamily: f.italic, fontWeight: 400 }}>real</i></span>
              <span className="tiny muted">{f.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Paletas listas</h4>
        <div className="preset-list">
          {Object.entries(PRESETS).map(([k, p]) => (
            <button type="button" key={k} className={cx('preset', isPreset(p) && 'on')} onClick={() => preset(k)}>
              <span className="swatches">{[...Object.values(p.blocks), p.base.background].map((c, i) => <i key={i} style={{ background: c }} />)}</span>
              <span className="small">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Colores de los bloques</h4>
        <p className="tiny muted" style={{ margin: 0 }}>Los bloques grandes de la página de inicio. El texto encima se pone claro u oscuro solo para que se lea.</p>
        <div className="grid g2">
          {BLOCK_FIELDS.map(([k, label, hint]) => (
            <Field key={k} label={label} hint={hint}><ColorInput label={label} value={draft.blocks[k]} onChange={(v) => setBlock(k, v)} /></Field>
          ))}
        </div>
        <div className="block-preview">
          {['dark', 'red', 'blue', 'lime', 'yellow'].map((k) => <span key={k} style={{ background: tokens[`block-${k}`], color: tokens[`on-${k}`] }}>Aa</span>)}
        </div>
      </div>

      <div className="card stack">
        <h4 style={{ margin: 0 }}>Colores generales</h4>
        <p className="tiny muted" style={{ margin: 0 }}>Con estos se calculan solos los tonos de botones, fondos, avisos y paneles.</p>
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
          <h3 style={{ margin: 0 }}>Título de <i>ejemplo</i></h3>
          <p className="small muted" style={{ margin: 0 }}>Texto secundario para descripciones.</p>
          <div className="row">
            <button type="button" className="btn sm">Botón principal</button>
            <button type="button" className="btn sage sm">Botón secundario</button>
            <button type="button" className="btn light sm">Botón claro</button>
          </div>
          <div className="row"><Badge tone="ok">Correcto</Badge><Badge tone="warn">Atención</Badge><Badge tone="danger">Alerta</Badge><Badge tone="info">Info</Badge></div>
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

      <button type="button" className="btn link xs" style={{ alignSelf: 'flex-start' }} onClick={() => { preset('bloques'); setLayout('bloques'); }}><Icon name="x" size={12} /> Regresar al diseño de bloques original</button>
      <SaveBar onSave={save} busy={busy} dirty={dirty} />
    </div>
  );
}
