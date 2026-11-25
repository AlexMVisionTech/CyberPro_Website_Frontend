import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Server, ArrowRight, Star, Building2, GraduationCap,
  CalendarDays, ChevronLeft, Clock
} from 'lucide-react';
import ScrollReveal from '../components/ScrollReveal';
import Partners from '../components/sections/Partners';
import CobeGlobe from '../components/CobeGlobe';
import usePrograms from '../hooks/usePrograms';
import useApiCollection from '../hooks/useApiCollection';
import './Home.css';

const CAT_LABELS = {
  foundation: "Foundations",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

function programSlug(program) {
  return `/programs/${program.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${program.id}`;
}

// The home page surfaces a curated six rather than "the first six": two
// picks per level with distinct imagery, chosen so the lineup reads as a
// deliberate tour of the catalog (cloud, networks, threat intel, data
// privacy, red team, blue team).
const FEATURED_TITLES = [
  'Cloud Computing & Security',
  'Security Essentials: Networks and Endpoints',
  'Cyber Threat Intelligence and Analysis',
  'Data Security and Privacy in Business Operations',
  'Advanced Ethical Hacking & Penetration Testing',
  'Advanced Security Operations & Threat Hunting',
];

const normalizeTitle = value => (value || '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

// Deterministic featured lineup that works for the demo catalog and any
// API-sourced catalog: preferred titles first, then a tier-balanced
// backfill so six programs always render when six exist.
function selectFeatured(programs) {
  const featured = [];
  const seen = new Set();
  const mark = prog => {
    const key = prog?.id ?? prog?.title;
    if (prog && key != null && !seen.has(key)) {
      seen.add(key);
      featured.push(prog);
    }
  };
  for (const title of FEATURED_TITLES) {
    const want = normalizeTitle(title);
    mark(programs.find(p => normalizeTitle(p.title).startsWith(want)));
  }
  const tiers = ['foundation', 'intermediate', 'advanced', 'expert'];
  while (featured.length < 6) {
    const before = featured.length;
    for (const tier of tiers) {
      mark(programs.find(p => !seen.has(p.id ?? p.title)
        && (p.cat === tier || normalizeTitle(p.lvl) === tier)));
      if (featured.length >= 6) break;
    }
    if (featured.length === before) {
      mark(programs.find(p => !seen.has(p.id ?? p.title)));
      if (featured.length === before) break;
    }
  }
  return featured.slice(0, 6);
}

const HERO_AUDIENCES = [
  {
    key: 'individuals',
    label: 'Individuals',
    desc: 'Hands-on labs, global certifications, and career support for your next role in security, AI, or cloud.',
    cta: 'Explore Programs',
    to: '/programs',
  },
  {
    key: 'industry',
    label: 'Industry',
    desc: 'Workforce capability programs that upskill teams across cybersecurity, cloud, and AI — built for enterprise scale.',
    cta: 'Industry Solutions',
    to: '/corporate',
  },
  {
    key: 'government',
    label: 'Government',
    desc: 'National cyber readiness — capability programs that secure public services and critical infrastructure.',
    cta: 'Government Solutions',
    to: '/government',
  },
];

function eventTimestamp(event) {
  const match = event.date?.match(/[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}/);
  const timestamp = match ? Date.parse(match[0]) : NaN;
  return Number.isNaN(timestamp) ? Number.MAX_SAFE_INTEGER : timestamp;
}

function useCounter(target, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const startTime = Date.now();
        const step = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / duration, 1);
          setCount(Math.floor(progress * target));
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            setCount(target);
          }
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return [count, ref];
}

function StatItem({ target, suffix, label }) {
  const [count, ref] = useCounter(target);
  return (
    <div className="stat-item" ref={ref}>
      <div className="stat-number">{count.toLocaleString('en-US')}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

const TESTIMONIALS = [
  { initials: 'KO', name: 'Kevin Omondi', role: 'SOC Analyst at Safaricom', quote: 'The hands-on sandbox labs at Cyberpro Global were a game-changer. I transitioned from IT helpdesk to a SOC Analyst role within 6 months.' },
  { initials: 'AM', name: 'Amina M.', role: 'AI Engineer at Microsoft', quote: 'The curriculum offered the perfect balance of statistical theory and model deployment pipelines. Exactly what I needed to upskill.' },
  { initials: 'JN', name: 'Joseph Njuguna', role: 'Cloud Specialist at KCB Bank', quote: 'The AWS certification preparation sessions helped me pass on my first attempt. The lab simulation was extremely close to real-world production.' },
];


export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeAdvantage, setActiveAdvantage] = useState(1);
  const [audience, setAudience] = useState('individuals');
  const [slidePaused, setSlidePaused] = useState(false);
  // Heartbeat for the event beacon's countdown chip — a slow tick is
  // enough because the readout only shows minutes.
  const [now, setNow] = useState(Date.now());
  // The globe is fully self-driving — its physics, pulse traffic and drill
  // story all live inside CobeGlobe. Home only forwards drag gestures.
  const globeApi = useRef(null);
  const { programs, loading: programsLoading, error: programsError } = usePrograms();
  const { items: events } = useApiCollection('/events');
  const featuredPrograms = selectFeatured(programs);
  // The featured event comes straight from the admin-managed collection:
  // the nearest upcoming event, otherwise the first published event.
  const featuredEvent = [...events].filter(event => eventTimestamp(event) >= Date.now()).sort((a, b) => eventTimestamp(a) - eventTimestamp(b))[0]
    || events[0];
  const featuredProgram = programs[0];
  const featuredEventImage = featuredEvent?.img;
  // Countdown chip on the event beacon: a live T-minus readout of days,
  // hours and minutes, refreshed on the half-minute heartbeat above.
  const featuredEventTs = featuredEvent && eventTimestamp(featuredEvent) !== Number.MAX_SAFE_INTEGER
    ? eventTimestamp(featuredEvent)
    : null;
  const fcount = (() => {
    if (!featuredEventTs || featuredEventTs <= now) return null;
    const diff = featuredEventTs - now;
    return {
      d: Math.floor(diff / 86400000),
      h: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
      m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
    };
  })();
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (slidePaused) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide(s => (s + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slidePaused]);

  const dragGlobe = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    globeApi.current?.grab(event);
  };

  const moveGlobe = (event) => {
    globeApi.current?.dragTo(event);
  };

  const releaseGlobe = () => {
    globeApi.current?.release();
  };

  // Join the Fig. 01-03 callouts to the logo with measured hairlines:
  // endpoints are read from the live DOM (note edges -> seal edge) and
  // recomputed on resize, so the tethers always land on the logo.
  const noteEls = useRef([]);
  const notesLinksRef = useRef(null);
  const globeWrapRef = useRef(null);

  useEffect(() => {
    const svg = notesLinksRef.current;
    const wrap = globeWrapRef.current;
    if (!svg || !wrap) return;
    const lines = Array.from(svg.querySelectorAll('line'));
    const gradients = Array.from(svg.querySelectorAll('linearGradient'));

    const layout = () => {
      const box = svg.parentElement.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      svg.setAttribute('width', box.width);
      svg.setAttribute('height', box.height);
      const wrapRect = wrap.getBoundingClientRect();
      const cx = wrapRect.left - box.left + wrapRect.width / 2;
      const cy = wrapRect.top - box.top + wrapRect.height / 2;
      noteEls.current.forEach((note, index) => {
        const line = lines[index];
        const gradient = gradients[index];
        if (!note || !line) return;
        const rect = note.getBoundingClientRect();
        const ax = index === 0 ? rect.right - box.left : rect.left - box.left;
        const ay = rect.top - box.top + rect.height / 2;
        // Stop at the seal's edge so the line joins the logo cleanly
        const dx = cx - ax;
        const dy = cy - ay;
        const distance = Math.hypot(dx, dy) || 1;
        const brand = wrap.querySelector('.cobe-brand');
        const seal = brand ? brand.getBoundingClientRect().width / 2 + 2 : 24;
        const ex = cx - (dx / distance) * seal;
        const ey = cy - (dy / distance) * seal;
        line.setAttribute('x1', ax.toFixed(1));
        line.setAttribute('y1', ay.toFixed(1));
        line.setAttribute('x2', ex.toFixed(1));
        line.setAttribute('y2', ey.toFixed(1));
        if (gradient) {
          gradient.setAttribute('x1', ax.toFixed(1));
          gradient.setAttribute('y1', ay.toFixed(1));
          gradient.setAttribute('x2', ex.toFixed(1));
          gradient.setAttribute('y2', ey.toFixed(1));
        }
      });
    };

    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, []);

  const featuredProgramSlug = featuredProgram ? programSlug(featuredProgram) : '/programs';
  const activeAudience = HERO_AUDIENCES.find(a => a.key === audience) ?? HERO_AUDIENCES[0];

  return (
    <div className="home">
      <section className="hero-nova" aria-label="Cyberpro Global introduction">
        <div className="hero-nova__atmos" aria-hidden="true">
          <span className="hero-nova__grain" />
        </div>
        <div className="container hero-nova__layout">
          <div className="hero-nova__content">
            <p className="hero-nova__eyebrow">Admissions open · 2027 cohorts</p>
            <h1 className="hero-nova__title">
              Master cyber defense the way it&rsquo;s <span className="hero-nova__title-accent">actually fought.</span>
            </h1>
            <p className="hero-nova__sub">
              Cyberpro Global trains professionals in live-fire labs, certification-aligned programs,
              and real-world career support — from first login to first day on the job.
            </p>
            <div className="hero-nova__audiences" aria-label="Choose your path">
              {HERO_AUDIENCES.map(item => (
                <button
                  key={item.key}
                  type="button"
                  className={`hero-nova__audience-btn${audience === item.key ? ' hero-nova__audience-btn--active' : ''}`}
                  onClick={() => setAudience(item.key)}
                  aria-pressed={audience === item.key}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="hero-nova__audience-desc" key={audience}>
              {activeAudience.desc}
            </p>
            <div className="hero-nova__actions">
              <Link to={activeAudience.to} className="btn btn-primary btn-lg">{activeAudience.cta} <ArrowRight size={17} /></Link>
              <Link to="/contact" className="btn hero-nova__btn-ghost btn-lg"><Building2 size={17} /> Talk to our team</Link>
            </div>
          </div>

          <div className="hero-nova__visual">
            <div className="hero__globe-panel">
              <div
                className="hero__globe-wrap"
                ref={globeWrapRef}
                onPointerDown={dragGlobe}
                onPointerMove={moveGlobe}
                onPointerUp={releaseGlobe}
                onPointerCancel={releaseGlobe}
              >
                <CobeGlobe ref={globeApi} />
              </div>
              <span className="hero__globe-values-rule" aria-hidden="true" />
              <div className="hero__globe-values" aria-label="Technology, Security, Resilience">
                <span className="hero__globe-values-word hero__globe-values-word--tech">Technology</span>
                <i aria-hidden="true" />
                <span className="hero__globe-values-word hero__globe-values-word--sec">Security</span>
                <i aria-hidden="true" />
                <span className="hero__globe-values-word hero__globe-values-word--res">Resilience</span>
              </div>
              <div className="hero__globe-notes" aria-label="Cyberpro Global at a glance">
                <svg className="hero__globe-notes-links" aria-hidden="true" ref={notesLinksRef}>
                  <defs>
                    {[0, 1, 2].map(index => (
                      <linearGradient key={index} id={`fig-link-${index}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="0">
                        <stop offset="0" stopColor="rgba(148, 190, 233, 0.6)" />
                        <stop offset="1" stopColor="rgba(148, 190, 233, 0.14)" />
                      </linearGradient>
                    ))}
                  </defs>
                  {[0, 1, 2].map(index => (
                    <line key={index} x1="0" y1="0" x2="0" y2="0" stroke={`url(#fig-link-${index})`} strokeWidth="1" strokeLinecap="round" />
                  ))}
                </svg>
                <div className="hero__globe-note hero__globe-note--outcomes" ref={el => { noteEls.current[0] = el; }}>
                  <p className="hero__globe-note-figure"><b>94</b><span>%</span></p>
                  <p className="hero__globe-note-copy"><strong>Alumni employment</strong><small>Working in the field after graduation</small></p>
                </div>
                <div className="hero__globe-note hero__globe-note--partners" ref={el => { noteEls.current[1] = el; }}>
                  <p className="hero__globe-note-figure"><b>45</b><span>+</span></p>
                  <p className="hero__globe-note-copy"><strong>Partner organizations</strong><small>Employers, universities &amp; governments</small></p>
                </div>
                <div className="hero__globe-note hero__globe-note--labs" ref={el => { noteEls.current[2] = el; }}>
                  <p className="hero__globe-note-figure"><b>24</b><span>/7</span></p>
                  <p className="hero__globe-note-copy"><strong>Live-fire labs</strong><small>The cyber range never closes</small></p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="hero-nova__featured" aria-label="Featured at Cyberpro">
            <Link to="/events" className="hero-nova__fcard hero-nova__fcard--event">
              <span className="hero-nova__fcard-sweep" aria-hidden="true" />
              <span className={`hero-nova__fcard-thumb${featuredEventImage ? ' hero-nova__fcard-thumb--photo' : ' hero-nova__fcard-thumb--icon'}`}>
                {featuredEventImage
                  ? <img src={featuredEventImage} alt="" loading="lazy" />
                  : <CalendarDays size={20} aria-hidden="true" />}
              </span>
              <span className="hero-nova__fcard-copy">
                <span className="hero-nova__fcard-status">
                  <i aria-hidden="true" />
                  {fcount
                    ? <>EVENT · <span className="hero-nova__fcount">T-{fcount.d}D {fcount.h}H {fcount.m}M</span></>
                    : 'EVENT · REGISTRATION OPEN'}
                </span>
                <strong>{featuredEvent?.title || 'Events & community'}</strong>
                <span>{[featuredEvent?.date, featuredEvent?.type || 'Workshops, webinars and meetups'].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="hero-nova__fcard-cta"><ArrowRight size={15} className="hero-nova__fcard-arrow" aria-hidden="true" /></span>
            </Link>
            <Link to={featuredProgramSlug} className="hero-nova__fcard hero-nova__fcard--course">
              <span className="hero-nova__fcard-sweep" aria-hidden="true" />
              <span className={`hero-nova__fcard-thumb${featuredProgram?.img ? ' hero-nova__fcard-thumb--photo' : ' hero-nova__fcard-thumb--icon'}`}>
                {featuredProgram?.img
                  ? <img src={featuredProgram.img} alt="" loading="lazy" />
                  : <GraduationCap size={20} aria-hidden="true" />}
              </span>
              <span className="hero-nova__fcard-copy">
                <span className="hero-nova__fcard-status"><i aria-hidden="true" />PROGRAM · ENROLLING NOW</span>
                <strong>{featuredProgram?.title || (programsLoading ? 'Loading programs…' : 'Professional learning')}</strong>
                <span>{featuredProgram?.dur || 'Practical, career-focused pathways'}</span>
              </span>
              <span className="hero-nova__fcard-cta"><ArrowRight size={15} className="hero-nova__fcard-arrow" aria-hidden="true" /></span>
            </Link>
            <Link to="/cyber-labs" className="hero-nova__fcard hero-nova__fcard--lab">
              <span className="hero-nova__fcard-sweep" aria-hidden="true" />
              <span className="hero-nova__fcard-thumb hero-nova__fcard-thumb--icon"><Server size={20} aria-hidden="true" /></span>
              <span className="hero-nova__fcard-copy">
                <span className="hero-nova__fcard-status"><i aria-hidden="true" />LAB · ALWAYS-ON</span>
                <strong>Virtual Cyber Labs</strong>
                <span>Practice in guided sandboxes<i className="hero-nova__fcursor" aria-hidden="true" /></span>
              </span>
              <span className="hero-nova__fcard-cta"><ArrowRight size={15} className="hero-nova__fcard-arrow" aria-hidden="true" /></span>
            </Link>
          </div>
        </div>
      </section>
      <Partners />

      <section className="section featured-section" aria-labelledby="featured-programs-title">
        <div className="container">
          <ScrollReveal>
            <header className="featured-head">
              <div className="featured-head__intro">
                <span className="section-label">Professional learning</span>
                <h2 className="section-title featured-head__title" id="featured-programs-title">
                  Build capability for what comes next.
                </h2>
              </div>
              <div className="featured-head__aside">
                <p className="featured-head__sub">
                  Six flagship programs hand-picked from a catalog of {programs.length} — from first
                  principles to specialist operations, every one taught hands-on.
                </p>
                <Link to="/programs" className="featured-head__link">
                  Browse the full catalog <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </header>
          </ScrollReveal>

          <div className="featured-grid">
            {programsLoading && Array.from({ length: 6 }).map((_, i) => (
              <div className="featured-grid__slot" key={`skeleton-${i}`} aria-hidden="true">
                <div className="feat-card feat-card--skeleton">
                  <div className="feat-card__media feat-skeleton" />
                  <div className="feat-card__body">
                    <div className="feat-skeleton feat-skeleton--title" />
                    <div className="feat-skeleton feat-skeleton--text" />
                    <div className="feat-skeleton feat-skeleton--meta" />
                  </div>
                </div>
              </div>
            ))}
            {!programsLoading && featuredPrograms.length === 0 && (
              <p className="featured-empty" role={programsError ? 'alert' : undefined}>
                {programsError || 'Programs are being published right now — the full catalog will be back shortly.'}
              </p>
            )}
            {!programsLoading && featuredPrograms.map((prog, i) => (
              <ScrollReveal key={programSlug(prog)} delay={0.05 + i * 0.05} className="featured-grid__slot">
                <article className="feat-card" data-tier={prog.cat || ''}>
                  <div className="feat-card__media">
                    <img src={prog.img} alt="" loading="lazy" />
                    <span className="feat-card__tier">{CAT_LABELS[prog.cat] || prog.lvl}</span>
                    <span className="feat-card__index">{String(i + 1).padStart(2, '0')}</span>
                    {prog.certs && <span className="feat-card__cert">Certificate · {prog.certs}</span>}
                  </div>
                  <div className="feat-card__body">
                    <h3 className="feat-card__title"><Link to={programSlug(prog)}>{prog.title}</Link></h3>
                    <p className="feat-card__desc">{prog.desc}</p>
                    <div className="feat-card__meta">
                      <span className="feat-card__stats">
                        <Clock size={13} aria-hidden="true" />{prog.dur}
                        <i className="feat-card__dot" aria-hidden="true" />
                        {prog.fee}
                      </span>
                      <Link to={programSlug(prog)} className="feat-card__cta">
                        View program <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={0.15}>
            <div className="featured-foot">
              <p className="featured-foot__note">
                <GraduationCap size={16} aria-hidden="true" />
                Every program maps to industry certification tracks and is taught by practicing security engineers.
              </p>
              <Link to="/programs" className="btn btn-outline">View All {programs.length} Programs <ArrowRight size={16} /></Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="impact-section">
        <div className="container">
          <div className="impact-bar">
            <StatItem target={1500} suffix="+" label="Learners reached" />
            <div className="impact-divider" />
            <StatItem target={13} suffix="" label="Learning pathways" />
            <div className="impact-divider" />
            <StatItem target={45} suffix="+" label="Partner organizations" />
            <div className="impact-divider" />
            <StatItem target={94} suffix="%" label="Alumni employment" />
          </div>
        </div>
      </section>

      <section className="section section-alt advantages-section">
        <div className="container">
          <ScrollReveal>
            <div className="advantages-header">
              <div>
                <span className="section-label">Academia Advantages</span>
                <h2 className="section-title">Designed for Careers, Guided by Experts</h2>
              </div>
              <p className="section-subtitle">A practical learning environment built around real labs, certification readiness, competitive practice, and career support.</p>
            </div>
          </ScrollReveal>
          <div className="advantages-board">
            <ScrollReveal delay={0.05}>
              <div className="advantages-command">
                <span className="advantages-command__label">Career Readiness Map</span>
                <h3 className="advantages-command__title">From first lab to job-ready portfolio.</h3>
                <p className="advantages-command__desc">Every learner moves through a practical sequence: simulate, certify, compete, and launch.</p>
                <div className="advantages-command__metrics">
                  <div>
                    <strong>01</strong>
                    <span>Simulate</span>
                  </div>
                  <div>
                    <strong>02</strong>
                    <span>Certify</span>
                  </div>
                  <div>
                    <strong>03</strong>
                    <span>Compete</span>
                  </div>
                  <div>
                    <strong>04</strong>
                    <span>Launch</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
            <div className="advantages-grid" aria-label="Academy advantages accordion">
              {[
                { title: 'Virtual Labs Environment', desc: 'Access real sandbox servers, virtual networks, and live attack simulations directly inside your browser. No local configuration required.' },
                { title: 'Global Certifications', desc: 'Our curriculum strictly aligns with leading industry standards, preparing you for Cisco, CompTIA, AWS, EC-Council, and Microsoft exams.' },
                { title: 'CTF Competitions', desc: 'Participate in regular Capture The Flag events and hackathons. Compete with peers globally to sharpen your practical defensive skills.' },
                { title: 'Career Acceleration', desc: 'Benefit from dedicated mock interviews, CV optimization, and direct profile targeting for our network of global enterprise recruiters.' },
              ].map((f, i) => (
                <ScrollReveal key={i} delay={i * 0.08}>
                  <div
                    className={`feature-card${activeAdvantage === i ? ' feature-card--active' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={activeAdvantage === i}
                    onMouseEnter={() => setActiveAdvantage(i)}
                    onFocus={() => setActiveAdvantage(i)}
                    onClick={() => setActiveAdvantage(i)}
                  >
                    <span className="feature-card__step">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="feature-card__title">{f.title}</h3>
                      <p className="feature-card__desc">{f.desc}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="labs-section">
        <div className="container">
          <ScrollReveal>
            <div className="labs-header">
              <div>
                <span className="labs-label">Virtual Labs Sandbox</span>
                <h2 className="labs-title">Fully Immersive In-Browser Labs</h2>
                <p className="labs-subtitle">Practice real-world scenarios in sandboxed environments. No installations, no configuration — just launch and learn.</p>
              </div>
              <Link to="/cyber-labs" className="btn btn-white btn-lg">Launch Sandbox Labs <ArrowRight size={18} /></Link>
            </div>
          </ScrollReveal>
          <div className="grid grid-4">
            {[
              { title: 'SOC Dashboard', desc: 'Simulated security operations center for real-time log audits, alert triage, and incident response.', tag: 'SOC Operations' },
              { title: 'Network Simulator', desc: 'Configure RIP, OSPF routers, VLANs, and packet filters in a live virtual topology.', tag: 'Network Defense' },
              { title: 'Linux Security Lab', desc: 'Server hardening, iptables firewall setups, SSH key management, and privilege audits.', tag: 'Linux Hardening' },
              { title: 'AI Security Sandbox', desc: 'Test machine learning models against adversarial inputs and data poisoning attacks.', tag: 'AI Threat Testing' },
            ].map((lab, i) => (
              <ScrollReveal key={i} delay={i * 0.08}>
                <div className="lab-card">
                  <div className="lab-card__header">
                    <span className="lab-card__tag">{lab.tag}</span>
                  </div>
                  <div className="lab-card__terminal" aria-hidden="true">
                    <div className="lab-card__terminal-line"><span className="lab-term-green">$</span> initializing sandbox...</div>
                    <div className="lab-card__terminal-line"><span className="lab-term-blue">→</span> environment ready</div>
                    <div className="lab-card__terminal-line"><span className="lab-term-yellow">»</span> awaiting input_</div>
                  </div>
                  <h3 className="lab-card__title">{lab.title}</h3>
                  <p className="lab-card__desc">{lab.desc}</p>
                  <div className="lab-card__footer">
                    <Link to="/cyber-labs" className="lab-card__cta">
                      Open lab <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt success-section">
        <div className="container">
          <ScrollReveal>
            <header className="featured-head featured-head--tight">
              <div className="featured-head__intro">
                <span className="section-label">People and outcomes</span>
                <h2 className="section-title featured-head__title">Skills that make a difference.</h2>
              </div>
              <div className="featured-head__aside">
                <p className="featured-head__sub">
                  Hear from professionals who have grown their capabilities with Cyberpro — from first
                  certificate to specialist practice.
                </p>
              </div>
            </header>
          </ScrollReveal>
          <ScrollReveal delay={0.15}>
            <div
              className="testimonial-container"
              onMouseEnter={() => setSlidePaused(true)}
              onMouseLeave={() => setSlidePaused(false)}
              onFocusCapture={() => setSlidePaused(true)}
              onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSlidePaused(false); }}
            >
              {TESTIMONIALS.map((t, i) => (
                <div className={`testimonial-card ${i === currentSlide ? 'testimonial-card--active' : ''}`} key={i}>
                  <div className="testimonial-header">
                    <div className="testimonial-avatar">{t.initials}</div>
                    <div>
                      <div className="testimonial-name">{t.name}</div>
                      <div className="testimonial-role">{t.role}</div>
                    </div>
                  </div>
                  <div className="testimonial-stars" aria-label="Rated 5 out of 5">
                    {[...Array(5)].map((_, j) => <Star key={j} size={13} fill="#f4b63f" color="#f4b63f" />)}
                  </div>
                  <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <div
              className="testimonial-controls"
              onMouseEnter={() => setSlidePaused(true)}
              onMouseLeave={() => setSlidePaused(false)}
            >
              <button className="testimonial-arrow" aria-label="Previous testimonial" onClick={() => setCurrentSlide(s => (s - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}><ChevronLeft size={18} /></button>
              <div className="testimonial-dots">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  className={`testimonial-dot ${i === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === currentSlide ? 'true' : undefined}
                />
              ))}
              </div>
              <button className="testimonial-arrow" aria-label="Next testimonial" onClick={() => setCurrentSlide(s => (s + 1) % TESTIMONIALS.length)}><ArrowRight size={18} /></button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="cta-section">
        <span className="hero-nova__grain" aria-hidden="true" />
        <div className="container cta-inner">
          <div className="hero__globe-values cta-values" aria-label="Technology, Security, Resilience">
            <span className="hero__globe-values-word hero__globe-values-word--tech">Technology</span>
            <i aria-hidden="true" />
            <span className="hero__globe-values-word hero__globe-values-word--sec">Security</span>
            <i aria-hidden="true" />
            <span className="hero__globe-values-word hero__globe-values-word--res">Resilience</span>
          </div>
          <span className="cta-kicker">Start a conversation</span>
          <h2 className="cta-title">
            <span>Let’s build a more</span>
            <span>capable, connected,</span>
            <span>and secure future.</span>
          </h2>
          <p className="cta-desc">Tell us what you’re working toward. We’ll help you find the right place to start.</p>
          <div className="flex-center gap-4">
            <Link to="/contact" className="btn btn-white btn-lg">Contact Cyberpro</Link>
            <Link to="/about" className="btn btn-outline btn-lg">Learn about us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
