import ScrollReveal from '../ScrollReveal';
import './Partners.css';

const PARTNER_LOGOS = [
  { src: '/partners/ictalogo.png?v=2', alt: 'ICTA Logo' },
  { src: '/partners/ksglogo.jpg?v=2', alt: 'KSG Logo' },
  { src: '/partners/art_032814_side01.jpg?v=2', alt: 'ART Partner' },
  { src: '/partners/logo.png?v=2', alt: 'Partner Logo' },
  { src: '/partners/mmulogo1.png?v=2', alt: 'MMU Logo' },
  { src: '/partners/UoN_Logo.png?v=2', alt: 'University of Nairobi' },
  { src: '/partners/fd2b085c-c21b-408d-9439-e2531bb5e66a.png?v=2', alt: 'Partner Organization' },
];

/* Rotating endorsement seal: two upright text arcs (words never render
   upside-down), diamonds closing the ring, and a static shield-check core.
   textLength is pinned to the half-circumference so the arcs fill exactly. */
function RegistrySeal() {
  return (
    <div className="partners-seal" aria-hidden="true">
      <svg className="partners-seal__rotor" viewBox="0 0 120 120">
        <defs>
          <path id="seal-arc-top" d="M60 60 m-46 0 a46 46 0 1 1 92 0" fill="none" />
          <path id="seal-arc-bottom" d="M60 60 m-46 0 a46 46 0 1 0 92 0" fill="none" />
        </defs>
        <text className="partners-seal__text">
          <textPath href="#seal-arc-top" startOffset="50%" textLength="144" lengthAdjust="spacingAndGlyphs">
            CYBERPRO GLOBAL
          </textPath>
        </text>
        <text className="partners-seal__text">
          <textPath href="#seal-arc-bottom" startOffset="50%" textLength="144" lengthAdjust="spacingAndGlyphs">
            TRUSTED AFFILIATION
          </textPath>
        </text>
        <rect className="partners-seal__diamond" x="12.6" y="58.8" width="2.4" height="2.4" transform="rotate(45 13.8 60)" />
        <rect className="partners-seal__diamond" x="104.6" y="58.8" width="2.4" height="2.4" transform="rotate(45 105.8 60)" />
      </svg>
      <svg className="partners-seal__core" viewBox="0 0 120 120">
        <circle className="partners-seal__core-ring" cx="60" cy="60" r="31" />
        <path
          className="partners-seal__core-shield"
          d="M60 41l16 6.4v13.2c0 9.6-6.8 15.6-16 18.8-9.2-3.2-16-9.2-16-18.8V47.4z"
        />
        <path className="partners-seal__core-check" d="M52.5 60.5l5.4 5.4 10-10.8" />
      </svg>
    </div>
  );
}

export default function Partners() {
  return (
    <section className="partners-section" aria-label="Institutional partners">
      <div className="container partners-inner">
        <ScrollReveal>
          <header className="partners-statement">
            <div className="partners-statement__copy">
              <p className="partners-kicker">
                <span className="partners-kicker__dot" />
                Institutional Trust · Registry
              </p>
              <h2 className="partners-line">
                Trusted by <strong>leading universities</strong>, <strong>government agencies</strong>, and{' '}
                <strong>industry partners</strong>.
              </h2>
            </div>
            <RegistrySeal />
          </header>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          {/* The marquee loops a duplicated list for the seamless scroll —
              hidden from assistive tech, since the section label already
              names the partners and each tile would otherwise repeat.
              All copies load eagerly so no tile pops in mid-scroll. */}
          <div className="partners-marquee-container" aria-hidden="true">
            <div className="partners-marquee">
              {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((partner, index) => (
                <div className="partner-card" key={index}>
                  <span className="partner-tag">Nº{String((index % PARTNER_LOGOS.length) + 1).padStart(2, '0')}</span>
                  <div className="partner-logo-wrapper">
                    <img
                      src={partner.src}
                      alt=""
                      className="partner-logo"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
