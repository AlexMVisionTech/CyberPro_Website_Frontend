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

export default function Partners() {
  return (
    <section className="partners-section" aria-label="Institutional partners">
      <div className="partners-glow partners-glow--sky" aria-hidden="true" />
      <div className="partners-glow partners-glow--crimson" aria-hidden="true" />

      <div className="container partners-inner">
        <ScrollReveal>
          <header className="partners-statement">
            <div className="partners-statement__copy">
              <p className="partners-kicker">Institutional trust</p>
              <h2 className="partners-line">
                Trusted by <strong>leading universities</strong>, <strong>government agencies</strong>, and{' '}
                <strong>industry partners</strong>.
              </h2>
            </div>
            <div className="partners-stat">
              <span className="partners-stat__count">{String(PARTNER_LOGOS.length).padStart(2, '0')}</span>
              <span className="partners-stat__label">
                Partner<br />institutions
              </span>
            </div>
          </header>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          {/* The marquee loops a duplicated list for the seamless scroll —
              hidden from assistive tech, since the section label already
              names the partners and each tile would otherwise repeat.
              Looped copies load eagerly so no tile pops in mid-scroll. */}
          <div className="partners-marquee-container" aria-hidden="true">
            <div className="partners-marquee">
              {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((partner, index) => (
                <div className="partner-card" key={index}>
                  <div className="partner-logo-wrapper">
                    <img
                      src={partner.src}
                      alt=""
                      className="partner-logo"
                      loading={index < PARTNER_LOGOS.length ? 'lazy' : 'eager'}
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
