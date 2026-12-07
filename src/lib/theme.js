// Tema de colores configurable desde Ajustes → Colores.
// Keila elige unos colores base y el resto de tonos se calculan solos; cada tono se puede ajustar a mano.

const clamp = (x) => Math.max(0, Math.min(255, Math.round(x)));
export const isHex = (h) => /^#[0-9a-f]{6}$/i.test(String(h || ''));
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
/** Mezcla a con b; t = cuánto de b (0..1) */
export const mix = (a, b, t) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = toRgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10; };

/** Colores base que se editan en Ajustes */
export const BASE_FIELDS = [
  ['primary', 'Color principal', 'Botones, títulos, encabezados y lo importante.'],
  ['accent', 'Verde de acento', 'Botones secundarios, avisos de “bien”, detalles.'],
  ['soft', 'Verde suave', 'Calendario, etiquetas y fondos verdes claros.'],
  ['cream', 'Crema', 'Fondos de secciones, notas y bordes.'],
  ['background', 'Fondo de la página', 'El fondo general del sitio y de la app.'],
  ['text', 'Texto', 'Color de las letras.'],
];

export const PRESETS = {
  coral: { name: 'Coral · Candle · Leaf · Juniper', base: { primary: '#7d2826', accent: '#343723', soft: '#898861', cream: '#efe9d7', background: '#f7f3e9', text: '#2b2d1c' } },
  morado: { name: 'Morado y verde olivo', base: { primary: '#591a2b', accent: '#3e4217', soft: '#828f58', cream: '#e6d8cb', background: '#faf6f0', text: '#380e19' } },
  rosa: { name: 'Vino y rosa (original)', base: { primary: '#6e2236', accent: '#777f5d', soft: '#ccd2ab', cream: '#fad1da', background: '#fffbef', text: '#3a1d26' } },
};
export const DEFAULT_BASE = PRESETS.coral.base;

/** Todos los tonos que usa la app (variables CSS) con su nombre para Ajustes */
export const TOKENS = {
  wine: 'Principal', 'wine-dark': 'Principal oscuro', crimson: 'Principal profundo', rose: 'Acento (textos pequeños)',
  pink: 'Crema', 'pink-ghost': 'Crema muy claro (notas)', mocha: 'Detalle tostado', sand: 'Detalle claro', blue: 'Detalle alterno',
  bg: 'Fondo', 'bg-2': 'Fondo de secciones', cream: 'Fondo (alterno)', surface: 'Tarjetas', line: 'Líneas y bordes',
  ink: 'Texto', 'ink-2': 'Texto secundario', muted: 'Texto apagado',
  sage: 'Verde', 'sage-dark': 'Verde oscuro', 'sage-soft': 'Verde claro', 'sage-ghost': 'Verde muy claro',
  ok: 'Correcto', 'ok-bg': 'Correcto (fondo)', warn: 'Atención', 'warn-bg': 'Atención (fondo)',
  danger: 'Alerta', 'danger-bg': 'Alerta (fondo)', info: 'Información', 'info-bg': 'Información (fondo)',
};

/** Calcula todos los tonos a partir de los colores base (+ ajustes manuales) */
export function deriveTheme(stored) {
  const base = { ...DEFAULT_BASE, ...(stored?.base || {}) };
  for (const k of Object.keys(base)) if (!isHex(base[k])) base[k] = DEFAULT_BASE[k];
  const { primary, accent, soft, cream, background, text } = base;
  const W = '#ffffff', K = '#000000';
  const t = {
    wine: primary, 'wine-dark': mix(primary, K, 0.28), crimson: mix(primary, K, 0.4),
    rose: mix(soft, accent, 0.45),
    pink: cream, 'pink-ghost': mix(cream, W, 0.55), mocha: mix(soft, cream, 0.25), sand: mix(soft, cream, 0.45), blue: accent,
    bg: background, cream: background, 'bg-2': cream, surface: W, line: mix(cream, accent, 0.1),
    ink: text, 'ink-2': mix(text, background, 0.3), muted: mix(text, background, 0.4),
    sage: accent, 'sage-dark': mix(accent, K, 0.3), 'sage-soft': mix(soft, W, 0.45), 'sage-ghost': mix(soft, W, 0.82),
    ok: accent, 'ok-bg': mix(soft, W, 0.78), warn: '#8a5a1f', 'warn-bg': '#f4ead6',
    danger: mix(primary, K, 0.05), 'danger-bg': mix(primary, W, 0.88), info: mix(soft, K, 0.35), 'info-bg': mix(soft, W, 0.85),
  };
  for (const [k, v] of Object.entries(stored?.overrides || {})) if (TOKENS[k] && isHex(v)) t[k] = v;
  return { base, tokens: t };
}

const CACHE_KEY = 'kg-theme';
/** Aplica los tonos a la página (y los recuerda para que la siguiente visita no parpadee) */
export function applyTheme(tokens, { remember = true } = {}) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(tokens)) root.style.setProperty(`--${k}`, v);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && tokens.bg) meta.setAttribute('content', tokens.bg);
  if (remember) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(tokens)); } catch { /* sin almacenamiento */ } }
}
