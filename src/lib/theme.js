// Tema configurable desde Ajustes → Colores y diseño.
// Keila elige colores base, colores de los bloques y el estilo de letra; el resto de tonos se calcula solo
// y cada tono se puede ajustar a mano.

const clamp = (x) => Math.max(0, Math.min(255, Math.round(x)));
export const isHex = (h) => /^#[0-9a-f]{6}$/i.test(String(h || ''));
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
/** Mezcla a con b; t = cuánto de b (0..1) */
export const mix = (a, b, t) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = toRgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10; };
/** Texto legible (oscuro o claro) sobre un color de fondo */
export const onColor = (bg, dark = '#2b1418', light = '#ffffff') => (contrast(bg, dark) >= contrast(bg, light) ? dark : light);

/** Colores base que se editan en Ajustes */
export const BASE_FIELDS = [
  ['primary', 'Color principal', 'Botones principales, textos fuertes y encabezados.'],
  ['accent', 'Color secundario', 'Botones secundarios, palabras en itálica y detalles.'],
  ['soft', 'Color suave', 'Calendario, etiquetas y fondos claros.'],
  ['cream', 'Crema', 'Fondos de secciones, notas y bordes.'],
  ['background', 'Fondo de la página', 'El fondo general del sitio y de la app.'],
  ['text', 'Texto', 'Color de las letras.'],
];
/** Colores de los bloques grandes del sitio (portada, tarjetas, cinta, app) */
export const BLOCK_FIELDS = [
  ['dark', 'Bloque oscuro', 'Portada, pie de página y tarjeta del paso 1.'],
  ['red', 'Bloque rojo', 'Tarjeta “presencial” y paso 3.'],
  ['blue', 'Bloque azul', 'Tarjeta “online”, paso 2 y sección de resultados.'],
  ['lime', 'Bloque lima', 'Botón de la portada, sello y “¿Empezamos?”.'],
  ['yellow', 'Bloque amarillo', 'Cinta en movimiento y círculo detrás de la foto.'],
];

export const PRESETS = {
  bloques: {
    name: 'Bloques · Frosted Lime y Arctic Blue',
    base: { primary: '#3e1920', accent: '#7e222f', soft: '#c7d28d', cream: '#e4d6c3', background: '#ede1d1', text: '#3e1920' },
    blocks: { dark: '#3e1920', red: '#7e222f', blue: '#a8c5cb', lime: '#c7d28d', yellow: '#f9e5aa' },
    fonts: 'bloques',
  },
  coral: { name: 'Coral · Candle · Leaf · Juniper', base: { primary: '#7d2826', accent: '#343723', soft: '#898861', cream: '#efe9d7', background: '#f7f3e9', text: '#2b2d1c' }, blocks: { dark: '#343723', red: '#7d2826', blue: '#cfd2b4', lime: '#898861', yellow: '#efe9d7' }, fonts: 'clasico' },
  morado: { name: 'Morado y verde olivo', base: { primary: '#591a2b', accent: '#3e4217', soft: '#828f58', cream: '#e6d8cb', background: '#faf6f0', text: '#380e19' }, blocks: { dark: '#380e19', red: '#591a2b', blue: '#cfd5b8', lime: '#ccb093', yellow: '#e6d8cb' }, fonts: 'clasico' },
  rosa: { name: 'Vino y rosa (original)', base: { primary: '#6e2236', accent: '#777f5d', soft: '#ccd2ab', cream: '#fad1da', background: '#fffbef', text: '#3a1d26' }, blocks: { dark: '#6e2236', red: '#a24a5e', blue: '#ccd2ab', lime: '#fad1da', yellow: '#f6eee6' }, fonts: 'clasico' },
};
export const DEFAULT_PRESET = 'bloques';
export const DEFAULT_BASE = PRESETS[DEFAULT_PRESET].base;

export const FONT_SETS = {
  bloques: { label: 'Gruesa + itálica (como el PDF)', heading: '"Bricolage Grotesque", system-ui, sans-serif', body: '"Bricolage Grotesque", system-ui, sans-serif', italic: '"Instrument Serif", Georgia, serif', weight: '800', spacing: '-0.035em' },
  clasico: { label: 'Clásica elegante', heading: '"Cormorant Garamond", Georgia, serif', body: '"Manrope", system-ui, sans-serif', italic: '"Cormorant Garamond", Georgia, serif', weight: '500', spacing: '-0.01em' },
  moderno: { label: 'Moderna limpia', heading: '"Poppins", system-ui, sans-serif', body: '"Manrope", system-ui, sans-serif', italic: '"Instrument Serif", Georgia, serif', weight: '700', spacing: '-0.02em' },
};

/** Todos los tonos que usa la app (variables CSS) con su nombre para Ajustes */
export const TOKENS = {
  wine: 'Principal', 'wine-dark': 'Principal oscuro', crimson: 'Principal profundo', rose: 'Acento (textos pequeños)',
  pink: 'Crema', 'pink-ghost': 'Crema muy claro (notas)', mocha: 'Detalle tostado', sand: 'Detalle claro', blue: 'Detalle alterno',
  bg: 'Fondo', 'bg-2': 'Fondo de secciones', cream: 'Fondo (alterno)', surface: 'Tarjetas', line: 'Líneas y bordes',
  ink: 'Texto', 'ink-2': 'Texto secundario', muted: 'Texto apagado',
  sage: 'Secundario', 'sage-dark': 'Secundario oscuro', 'sage-soft': 'Suave', 'sage-ghost': 'Suave muy claro',
  ok: 'Correcto', 'ok-bg': 'Correcto (fondo)', warn: 'Atención', 'warn-bg': 'Atención (fondo)',
  danger: 'Alerta', 'danger-bg': 'Alerta (fondo)', info: 'Información', 'info-bg': 'Información (fondo)',
  'block-dark': 'Bloque oscuro', 'block-red': 'Bloque rojo', 'block-blue': 'Bloque azul', 'block-lime': 'Bloque lima', 'block-yellow': 'Bloque amarillo',
};

/** Calcula todos los tonos a partir de los colores base (+ bloques, letras y ajustes manuales) */
export function deriveTheme(stored) {
  // Temas guardados con la versión anterior (sin bloques ni letras) se reemplazan por el diseño nuevo
  if (stored && stored.v !== 2) stored = null;
  const preset = PRESETS[DEFAULT_PRESET];
  const base = { ...preset.base, ...(stored?.base || {}) };
  for (const k of Object.keys(base)) if (!isHex(base[k])) base[k] = preset.base[k];
  const { primary, accent, soft, cream, background, text } = base;
  const W = '#ffffff', K = '#000000';
  // Si el tema guardado no trae bloques, se calculan de los colores base
  const autoBlocks = { dark: mix(primary, K, 0.15), red: accent, blue: mix(soft, W, 0.35), lime: soft, yellow: mix(cream, W, 0.3) };
  const blocks = { ...autoBlocks, ...(stored?.base ? {} : preset.blocks), ...(stored?.blocks || {}) };
  for (const k of Object.keys(blocks)) if (!isHex(blocks[k])) blocks[k] = autoBlocks[k];
  const fontsKey = FONT_SETS[stored?.fonts] ? stored.fonts : stored?.base ? 'clasico' : preset.fonts;
  const f = FONT_SETS[fontsKey];
  const roseTry = mix(soft, accent, 0.45);
  const t = {
    wine: primary, 'wine-dark': mix(primary, K, 0.28), crimson: mix(primary, K, 0.4),
    rose: contrast(roseTry, background) >= 4.5 ? roseTry : accent,
    pink: cream, 'pink-ghost': mix(cream, W, 0.55), mocha: mix(soft, cream, 0.25), sand: mix(soft, cream, 0.45), blue: accent,
    bg: background, cream: background, 'bg-2': cream, surface: W, line: mix(cream, text, 0.12),
    ink: text, 'ink-2': mix(text, background, 0.3), muted: mix(text, background, 0.4),
    sage: accent, 'sage-dark': mix(accent, K, 0.3), 'sage-soft': mix(soft, W, 0.45), 'sage-ghost': mix(soft, W, 0.82),
    ok: mix(soft, K, 0.55), 'ok-bg': mix(soft, W, 0.7), warn: '#8a5a1f', 'warn-bg': '#f4ead6',
    danger: mix(accent === primary ? primary : accent, K, 0.05), 'danger-bg': mix(accent, W, 0.88), info: mix(soft, K, 0.45), 'info-bg': mix(soft, W, 0.85),
    'block-dark': blocks.dark, 'block-red': blocks.red, 'block-blue': blocks.blue, 'block-lime': blocks.lime, 'block-yellow': blocks.yellow,
    'on-dark': onColor(blocks.dark, text, '#fff8ec'), 'on-red': onColor(blocks.red, text, '#fff8ec'), 'on-blue': onColor(blocks.blue, text, '#fff8ec'),
    'on-lime': onColor(blocks.lime, text, '#fff8ec'), 'on-yellow': onColor(blocks.yellow, text, '#fff8ec'),
  };
  for (const [k, v] of Object.entries(stored?.overrides || {})) if (TOKENS[k] && isHex(v)) t[k] = v;
  const fonts = { serif: f.heading, sans: f.body, italic: f.italic, 'heading-weight': f.weight, 'heading-spacing': f.spacing };
  return { base, blocks, fontsKey, tokens: { ...t, ...fonts } };
}

const CACHE_KEY = 'kg-theme';
/** Aplica los tonos y letras a la página (y los recuerda para que la siguiente visita no parpadee) */
export function applyTheme(tokens, { remember = true } = {}) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(tokens)) root.style.setProperty(`--${k}`, v);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && tokens.bg) meta.setAttribute('content', tokens.bg);
  if (remember) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(tokens)); } catch { /* sin almacenamiento */ } }
}
