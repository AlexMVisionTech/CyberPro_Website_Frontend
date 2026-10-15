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
    <section className="partners-section">
      <div className="container">
        <ScrollReveal>
          <p className="partners-caption">
            Trusted by leading universities, government agencies, and industry partners
          </p>
        </ScrollReveal>

        <div className="partners-marquee-container">
          <div className="partners-marquee">
            {/* Double the array for seamless infinite scroll */}
            {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((partner, index) => (
              <div className="partner-card" key={index}>
                <div className="partner-logo-wrapper">
                  <img
                    src={partner.src}
                    alt={partner.alt}
                    className="partner-logo"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
