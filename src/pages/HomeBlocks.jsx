// Página de inicio con diseño de bloques de color (como el PDF "Frosted Lime y Arctic Blue").
// Todo (textos, colores, logo, foto, cinta, resultados) se configura desde Ajustes.
import { Link } from 'react-router-dom';
import { Icon, useReveal } from '../components/ui';
import { ResultsCarousel } from '../components/BeforeAfter';
import { activeServices, DEFAULT_SERVICES, DEFAULT_SITE, usePublicSettings, useSiteImage } from '../lib/config';
import { useResults } from '../lib/results';

/** Texto con *palabras* en itálica (letra de acento) */
export function Rich({ text }) {
  return String(text || '').split(/(\*[^*]+\*)/g).map((t, i) => (t.startsWith('*') && t.endsWith('*') && t.length > 2 ? <i key={i}>{t.slice(1, -1)}</i> : t));
}

const BLOCKS = ['blue', 'red', 'dark', 'lime', 'yellow'];
const ITEM_ICONS = ['apple', 'dumbbell', 'chart', 'bell', 'calendar', 'leaf', 'sparkle', 'check'];

function HeroArt({ site }) {
  const hero = useSiteImage('hero');
  const logo = useSiteImage('logo');
  return (
    <div className="hb-art" aria-hidden={!hero}>
      <div className="hb-sun" />
      <div className={`hb-arch ${hero ? 'photo' : ''}`}>
        {hero ? <img src={hero} alt={site.heroEyebrow || 'Keila Guerrero'} /> : <img className="logo" src={logo || '/monogram.png'} alt="Logo" />}
      </div>
      {site.heroBadge && <div className="hb-badge"><span>{site.heroBadge}</span></div>}
    </div>
  );
}

function ServiceBlock({ k, s, i }) {
  const img = useSiteImage(`service-${k}`);
  const color = BLOCKS.includes(s.color) ? s.color : BLOCKS[i % 2];
  return (
    <div className={`hb-service b-${color} reveal`} style={{ transitionDelay: `${i * 0.08}s` }}>
      <div className="hb-service-top">
        <span className="hb-tag">{s.tag || `${String(i + 1).padStart(2, '0')} · ${s.short || ''}`}</span>
        <span className="hb-ico"><Icon name={s.icon || 'leaf'} size={20} /></span>
      </div>
      {img && <img className="hb-service-img" src={img} alt={s.label} loading="lazy" />}
      <h3>{s.label}</h3>
      <p>{s.desc}</p>
      {!!s.bullets?.filter(Boolean).length && <ul>{s.bullets.filter(Boolean).map((b) => <li key={b}>→ {b}</li>)}</ul>}
      <Link to={`/reservar?servicio=${k}`} className="hb-btn full">Reservar {(s.short || s.label).toLowerCase()} →</Link>
    </div>
  );
}

export default function HomeBlocks() {
  const ref = useReveal();
  const p = usePublicSettings();
  const site = p?.site || DEFAULT_SITE;
  const services = activeServices(p?.services || DEFAULT_SERVICES);
  const results = useResults(true).list;
  const aboutImg = useSiteImage(site.aboutEnabled ? 'about' : null);
  const marquee = (site.marquee || []).filter(Boolean);
  const steps = site.steps.filter((s) => s.title || s.text);
  const stepColors = ['dark', 'blue', 'red', 'outline'];

  return (
    <div ref={ref} className="hb">
      <header className="hb-hero">
        <div className="container hb-hero-grid">
          <div className="hb-hero-text">
            <div className="hb-eyebrow"><span className="dot" />{site.heroEyebrow}</div>
            <h1><Rich text={site.heroTitle} /></h1>
            <p className="lead">{site.heroLead}</p>
            <div className="cta">
              <Link to="/reservar" className="hb-btn lime">{site.ctaPrimary} →</Link>
              <Link to="/team" className="hb-btn outline">{site.ctaSecondary}</Link>
            </div>
          </div>
          <HeroArt site={site} />
        </div>
      </header>

      {site.marqueeEnabled !== false && marquee.length > 0 && (
        <div className="hb-marquee" aria-label={marquee.join(', ')}>
          <div className="track">
            {[0, 1].map((n) => (
              <span key={n} aria-hidden={n === 1}>{marquee.map((m) => <b key={m}>{m}<i>✦</i></b>)}</span>
            ))}
          </div>
        </div>
      )}

      <section className="hb-section" id="servicios">
        <div className="container">
          <div className="hb-head reveal">
            <h2><Rich text={site.servicesTitle} /></h2>
            <p>{site.servicesLead}</p>
          </div>
          <div className={`hb-services n${Math.min(3, Object.keys(services).length)}`}>
            {Object.entries(services).map(([k, s], i) => <ServiceBlock key={k} k={k} s={s} i={i} />)}
          </div>
        </div>
      </section>

      {site.aboutEnabled && (
        <section className="hb-section" id="sobre-mi">
          <div className="container hb-about">
            {aboutImg && <img className="reveal" src={aboutImg} alt={site.aboutTitle} />}
            <div className="reveal">
              <div className="hb-eyebrow plain">{site.aboutEyebrow}</div>
              <h2><Rich text={site.aboutTitle} /></h2>
              {String(site.aboutText || '').split(/\n{2,}/).map((t, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{t}</p>)}
            </div>
          </div>
        </section>
      )}

      <section className="hb-section" id="proceso">
        <div className="container">
          <h2 className="reveal"><Rich text={site.processTitle} /></h2>
          <div className="hb-steps">
            {steps.map((s, i) => (
              <div key={i} className={`hb-step s-${stepColors[i % stepColors.length]} reveal`} style={{ transitionDelay: `${i * 0.07}s` }}>
                <span className="n">{i + 1}</span>
                <div><h4>{s.title}</h4><p>{s.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hb-app" id="team">
        <div className="container hb-app-grid">
          <div className="reveal">
            <div className="hb-eyebrow plain">{site.teamEyebrow}</div>
            <h2><Rich text={site.teamTitle} /></h2>
            <p className="lead">{site.teamLead}</p>
            <div className="hb-pills">
              {site.teamItems.filter(Boolean).map((t, i) => <span key={i}><Icon name={ITEM_ICONS[i % ITEM_ICONS.length]} size={18} />{t}</span>)}
            </div>
            <Link to="/team" className="hb-btn dark">Entrar a Team →</Link>
          </div>
          {site.resultsEnabled !== false && (
            <div className="hb-phone-wrap reveal">
              <div className="hb-phone">
                <div className="screen"><ResultsCarousel list={results} empty={site.resultsEmpty} /></div>
              </div>
              {site.resultsLabel && results.length > 0 && <div className="hb-phone-label">{site.resultsLabel}</div>}
            </div>
          )}
        </div>
      </section>

      {site.quote && (
        <section className="hb-section hb-quote">
          <div className="container reveal">
            <p>“{site.quote}”</p>
            {site.quoteAuthor && <span>{site.quoteAuthor}</span>}
          </div>
        </section>
      )}

      {site.ctaEnabled !== false && (
        <section className="hb-cta">
          <div className="container reveal">
            <h2><Rich text={site.ctaTitle} /></h2>
            <p>{site.ctaText}</p>
            <Link to="/reservar" className="hb-btn dark">{site.ctaButton} →</Link>
          </div>
        </section>
      )}
    </div>
  );
}
