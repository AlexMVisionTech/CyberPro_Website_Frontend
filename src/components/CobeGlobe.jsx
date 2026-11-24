import { useEffect, useRef, useState } from 'react';
import createGlobe from 'cobe';
import { HUBS, PALETTE, createRangeSim } from './globeRange';

// The hero's live network globe — a Cobe sphere on glass, driven as a
// live-fire training range. Line-free by design: the sphere stays quiet
// and crystal-clean between drills. Four layers of life over the shell:
//
//  • ROTATION — Cobe v2 has no onRender and no internal loop; this
//    component owns the frame and calls globe.update() itself, with
//    fling physics: drags carry velocity, releases glide with inertia
//    and ease back into the ambient drift.
//  • BEACONS — city labels are CSS-anchored to the markers themselves
//    (cobe v2 bindables): they ride the rotation and fade out over the
//    horizon. Browsers without CSS anchor positioning simply skip them.
//  • COHORT PULSES — hub markers softly flare around the network as
//    cohorts land (globeRange.js); no arc lines anywhere.
//  • DRILLS — a periodic simulated intrusion streaks at HQ from a named
//    stretch of ocean — the only crimson line on the globe — gets
//    engaged and neutralized, logged by the telemetry strip. Always
//    framed as a drill — the range training its defenses.
//
// The network story itself: Nairobi HQ beaming in brand crimson against
// a partner-hub constellation spanning every timezone.

const INITIAL_ROTATION = -110; // deg — Nairobi HQ front-and-center on paint
const AMBIENT_DRIFT = 6; // deg/s — the slow ambient spin
const GLIDE_TAU = 1100; // ms — momentum eases back to ambient over ~1.1s
const DRAG_FACTOR = 0.35; // pointer px -> degrees of phi
const MAX_FLING = 320; // deg/s — release velocity cap

const TONE = {
  CALM: 'calm',
  ALERT: 'alert',
  ENGAGE: 'engage',
};

export default function CobeGlobe({ ref }) {
  const sceneRef = useRef(null);
  const canvasRef = useRef(null);

  // Rotation lives in refs — 60fps must never touch React state.
  const phiRef = useRef(INITIAL_ROTATION);
  const omegaRef = useRef(AMBIENT_DRIFT); // deg/s
  const dragRef = useRef({ active: false, lastX: 0, lastT: 0, vel: 0 });
  const inViewRef = useRef(true);
  const sizeRef = useRef({ width: 0, height: 0 });
  const markersVersionRef = useRef(-1);

  // Story state — updates a few times a minute, never per-frame.
  const [ticker, setTicker] = useState({ tone: TONE.CALM, text: 'ALL SECTORS NOMINAL' });
  const [alarm, setAlarm] = useState(false);
  const [neutralized, setNeutralized] = useState(0);
  const [threatChip, setThreatChip] = useState(null); // { id, label, clearing }
  const chipTimerRef = useRef(null);

  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [anchorsOk] = useState(() =>
    typeof window !== 'undefined' && window.CSS?.supports?.('position-anchor', '--cobe-x'));

  // ---- The frame: physics + story beats, then one globe.update() ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const sim = createRangeSim({ reducedMotion });
    if (reducedMotion) {
      omegaRef.current = 0;
      setTicker({ tone: TONE.CALM, text: 'RANGE STANDBY' });
    }

    let globe;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: 2,
        width: canvas.clientWidth || 440,
        height: canvas.clientHeight || 440,
        phi: INITIAL_ROTATION * (Math.PI / 180),
        theta: 0.26,
        dark: 1,
        diffuse: 1.2,
        scale: 0.8,
        mapSamples: 16000,
        mapBrightness: 6,
        baseColor: [0.36, 0.62, 0.88],
        markerColor: PALETTE.marker,
        glowColor: [0.2, 0.38, 0.6],
        markers: sim.buildMarkers(),
        arcs: sim.buildArcs(), // line-free: empty except during a drill
        arcColor: PALETTE.threat,
        arcWidth: 1,
        arcHeight: 0.12,
        markerElevation: 0.05,
      });
    } catch {
      return undefined;
    }
    markersVersionRef.current = sim.markersVersion();

    const handleEvents = (events) => {
      for (const event of events) {
        if (event.type === 'drill-detected') {
          setAlarm(true);
          setTicker({ tone: TONE.ALERT, text: `INTRUSION DRILL · ${event.label} → HQ` });
          setThreatChip({ id: event.id, label: event.label, clearing: false });
        } else if (event.type === 'drill-engaged') {
          setTicker({ tone: TONE.ENGAGE, text: `ENGAGED · ${event.label} — RANGE DEFENDING` });
        } else if (event.type === 'drill-neutralized') {
          setAlarm(false);
          setNeutralized(event.total);
          setTicker({ tone: TONE.CALM, text: `NEUTRALIZED · ${event.label} DRILL CLOSED` });
          setThreatChip(chip => (chip ? { ...chip, clearing: true } : null));
          if (chipTimerRef.current) clearTimeout(chipTimerRef.current);
          chipTimerRef.current = setTimeout(() => setThreatChip(null), 450);
        }
      }
    };

    let last = performance.now();
    let lastIdleCheck = 0;
    let engineTime = 0;
    let frame;
    const debug = import.meta.env.DEV ? {} : null;
    if (debug) window.__globeDebug = debug;
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 48);
      last = now;
      if (debug) {
        engineTime += dt;
        debug.time = engineTime;
        debug.phi = phiRef.current;
        debug.omega = omegaRef.current;
        debug.dragging = dragRef.current.active;
        debug.inView = inViewRef.current;
      }
      if (document.hidden) return;
      if (!inViewRef.current) {
        // Self-heal: a spurious off-screen report from IntersectionObserver
        // must never freeze the panel permanently — re-verify geometrically.
        if (now - lastIdleCheck > 2000) {
          lastIdleCheck = now;
          const rect = canvas.getBoundingClientRect();
          inViewRef.current = rect.bottom > 0 && rect.top < window.innerHeight;
        }
        if (!inViewRef.current) return;
      }

      // Fling physics: ambient drift is the attractor; while dragging,
      // the pointer is the only author of motion.
      if (!dragRef.current.active) {
        const target = reducedMotion ? 0 : AMBIENT_DRIFT;
        omegaRef.current += (target - omegaRef.current) * (1 - Math.exp(-dt / GLIDE_TAU));
        phiRef.current = (phiRef.current + omegaRef.current * (dt / 1000)) % 360;
      }

      // The story layer: pulses, drills, story beats for the HUD.
      sim.step(dt);
      const events = sim.takeEvents();
      if (events.length) handleEvents(events);

      const state = {
        phi: phiRef.current * (Math.PI / 180),
        arcs: sim.buildArcs(),
      };
      if (debug) state.numArcs = state.arcs.length;
      // Passing width/height resets the canvas bitmap — only on change.
      const { clientWidth: w, clientHeight: h } = canvas;
      if (w && h && (w !== sizeRef.current.width || h !== sizeRef.current.height)) {
        state.width = w;
        state.height = h;
        sizeRef.current = { width: w, height: h };
      }
      if (sim.markersVersion() !== markersVersionRef.current) {
        state.markers = sim.buildMarkers();
        markersVersionRef.current = sim.markersVersion();
      }
      globe.update(state);
    };
    frame = requestAnimationFrame(tick);

    // Sleep the whole engine the moment the panel scrolls away.
    const io = new IntersectionObserver(([entry]) => { inViewRef.current = entry.isIntersecting; });
    if (sceneRef.current) io.observe(sceneRef.current);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      if (chipTimerRef.current) clearTimeout(chipTimerRef.current);
      globe.destroy();
    };
  }, [reducedMotion]);

  // ---- Drag API, called by Home's pointer handlers on the wrap ----
  useEffect(() => {
    if (!ref) return;
    ref.current = {
      grab: (event) => {
        dragRef.current = { active: true, lastX: event.clientX, lastT: performance.now(), vel: 0 };
      },
      dragTo: (event) => {
        const drag = dragRef.current;
        if (!drag.active) return;
        const now = performance.now();
        const dphi = (event.clientX - drag.lastX) * DRAG_FACTOR;
        phiRef.current = (phiRef.current + dphi) % 360;
        const elapsed = Math.max(now - drag.lastT, 1);
        const vel = (dphi / elapsed) * 1000; // deg/s
        drag.vel = drag.vel * 0.75 + vel * 0.25; // smoothed release velocity
        drag.lastX = event.clientX;
        drag.lastT = now;
      },
      release: () => {
        const drag = dragRef.current;
        if (!drag.active) return;
        drag.active = false;
        omegaRef.current = reducedMotion ? 0 : Math.max(-MAX_FLING, Math.min(MAX_FLING, drag.vel));
      },
    };
  }, [ref, reducedMotion]);

  return (
    <div className={`hero__globe-scene cobe-scene${alarm ? ' is-alarm' : ''}`} ref={sceneRef}>
      <div className="cobe-glass" aria-hidden="true" />
      <canvas className="cobe-globe" ref={canvasRef} aria-label="Cyberpro Global live network globe" />

      {/* City beacons ride the markers via CSS anchor positioning; anchors
          live inside cobe's canvas wrapper, so they must be descendants of
          each beacon's containing block — the scene itself. That's why
          the beacons render as direct children, not a wrapped layer.
          Non-supporting browsers keep the sphere, quietly. */}
      {anchorsOk && (
        <>
          {HUBS.map(hub => (
            <span
              key={hub.id}
              className="cobe-beacon"
              aria-hidden="true"
              style={{
                '--beacon-anchor': `--cobe-${hub.id}`,
                '--beacon-visibility': `var(--cobe-visible-${hub.id}, 0)`,
              }}
            >
              {hub.label}
            </span>
          ))}
          <span
            className="cobe-beacon cobe-beacon--hq"
            aria-hidden="true"
            style={{
              '--beacon-anchor': '--cobe-nairobi',
              '--beacon-visibility': 'var(--cobe-visible-nairobi, 0)',
            }}
          >
            Nairobi · HQ
          </span>
        </>
      )}

      {/* The live drill chip rides the threat arc's apex. */}
      {anchorsOk && threatChip && (
        <div
          className={`cobe-chip${threatChip.clearing ? ' is-clearing' : ''}`}
          aria-hidden="true"
          style={{
            '--chip-anchor': `--cobe-arc-${threatChip.id}`,
            '--chip-visibility': threatChip.clearing
              ? '0'
              : `var(--cobe-visible-arc-${threatChip.id}, 0)`,
          }}
        >
          <b>DRILL</b>
          {threatChip.label}
        </div>
      )}

      {/* Telemetry strip along the sphere's southern foot. */}
      <div className="cobe-hud" aria-hidden="true">
        <span className="cobe-hud__feed"><i className="cobe-hud__dot" />LIVE-RANGE · SIM</span>
        <span className={`cobe-hud__event is-${ticker.tone}`}>{ticker.text}</span>
        <span className="cobe-hud__count">NEUTRALIZED <b>{String(neutralized).padStart(3, '0')}</b></span>
      </div>

      <div className="hero__globe-network-brand cobe-brand">
        <img src="/logo_blue-removebg-preview.png" alt="Cyberpro Global" />
      </div>
    </div>
  );
}
