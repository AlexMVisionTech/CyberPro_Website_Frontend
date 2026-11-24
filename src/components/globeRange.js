// The hero globe's live-range simulation — pure logic, no React, no DOM.
// CobeGlobe owns the frame loop and drinks from this module; keeping the
// story layer separate from the WebGL plumbing makes the network behavior
// easy to reason about (and to restyle) on its own.
//
// Two kinds of life run over the sphere — a deliberately LINE-FREE design:
//
//  • Cohort pulses — hub markers softly flare, one after another, like
//    cohorts landing across the partner network. No arc lines: the
//    globe stays quiet and crystal-clean between drills.
//  • Live-fire drills — every so often the range exercises its defenses:
//    a simulated intrusion streaks toward HQ from a named stretch of
//    ocean, gets engaged, and is neutralized, logged by the telemetry
//    strip. Always framed as a drill — a training-range visual, never
//    a real threat feed.

export const HQ = [-1.2921, 36.8219]; // Nairobi — Cyberpro Global HQ

// Partner hubs.
export const HUBS = [
  { id: 'london', label: 'London', location: [51.5074, -0.1278] },
  { id: 'frankfurt', label: 'Frankfurt', location: [50.1109, 8.6821] },
  { id: 'dubai', label: 'Dubai', location: [25.2048, 55.2708] },
  { id: 'mumbai', label: 'Mumbai', location: [19.076, 72.8777] },
  { id: 'singapore', label: 'Singapore', location: [1.3521, 103.8198] },
  { id: 'tokyo', label: 'Tokyo', location: [35.6762, 139.6503] },
  { id: 'sydney', label: 'Sydney', location: [-33.8688, 151.2093] },
  { id: 'joburg', label: 'Johannesburg', location: [-26.2041, 28.0473] },
  { id: 'saopaulo', label: 'São Paulo', location: [-23.5505, -46.6333] },
  { id: 'newyork', label: 'New York', location: [40.7128, -74.006] },
  { id: 'sanfrancisco', label: 'San Francisco', location: [37.7749, -122.4194] },
];

// Fictional origins for the live-fire drill: named after seas and straits,
// deliberately unattributable — the range exercises, nothing real implied.
// All within ~90° of Nairobi so cobe's fixed arc lift keeps each streak
// floating cleanly over the surface.
const DRILL_ORIGINS = [
  { id: 'northatlantic', label: 'N. Atlantic', location: [38.4, -45.2] },
  { id: 'maghreb', label: 'Off Maghreb', location: [31.8, -6.4] },
  { id: 'caspian', label: 'Caspian Sea', location: [40.9, 51.3] },
  { id: 'bengal', label: 'Bay of Bengal', location: [14.4, 87.4] },
  { id: 'sahara', label: 'Sahara', location: [22.6, 12.9] },
  { id: 'malacca', label: 'Malacca Strait', location: [4.2, 99.6] },
  { id: 'southatlantic', label: 'S. Atlantic', location: [-30, -15] },
  { id: 'baltic', label: 'Baltic Sea', location: [56, 19] },
];

// Palette tuned for the crystal-glass scene. One crimson, reserved for the
// HQ beacon and the drill; everything else stays ice-blue and calm.
export const PALETTE = {
  marker: [0.45, 0.82, 0.96],
  hubHot: [0.82, 0.98, 1],
  hq: [1, 0.19, 0.36],
  hqAlert: [1, 0.45, 0.52],
  threat: [1, 0.25, 0.32],
  threatFading: [0.66, 0.5, 0.55],
  threatDone: [0.42, 0.5, 0.58],
};

export function lerpRGB(from, to, t) {
  const x = Math.min(Math.max(t, 0), 1);
  return [
    from[0] + (to[0] - from[0]) * x,
    from[1] + (to[1] - from[1]) * x,
    from[2] + (to[2] - from[2]) * x,
  ];
}

const between = (min, max) => min + Math.random() * (max - min);

// smoothstep — pulses arrive fast, fall slow
const ease = t => {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
};

/**
 * createRangeSim — the network's heartbeat.
 *
 * step(dtMs) advances pulses and drills; buildArcs()/buildMarkers() return
 * what the globe should currently draw; takeEvents() hands React the story
 * beats (ticker copy, alarms) since the last take.
 */
export function createRangeSim({ reducedMotion = false } = {}) {
  const hubFlashes = new Map(); // hub id -> 0..1 (marker brightening)
  const events = [];

  let pulseTimer = 1400; // first cohort lands shortly after load
  let pulseIndex = 0;

  let threat = null; // { id, origin, phase, t }
  let threatTimer = 5200; // first drill ~5s in
  let drillSeq = 0;
  let neutralized = 0;
  let markersVersion = 0; // bumped whenever marker colors change shape

  const pulseDecayPerSec = 0.5;

  function step(dtMs) {
    if (reducedMotion) return;
    const dt = Math.min(dtMs, 64) / 1000;

    // --- Cohort pulses: calm markers lighting around the network ---
    pulseTimer -= dtMs;
    if (pulseTimer <= 0) {
      const hub = HUBS[pulseIndex % HUBS.length];
      pulseIndex += 1;
      const previous = hubFlashes.get(hub.id) ?? 0;
      hubFlashes.set(hub.id, Math.max(previous, 1));
      markersVersion += 1;
      pulseTimer = between(1500, 2800);
    }
    for (const [id, energy] of hubFlashes) {
      const next = energy - pulseDecayPerSec * dt;
      if (next <= 0) {
        hubFlashes.delete(id);
        markersVersion += 1; // flash ended — refresh markers
      } else {
        hubFlashes.set(id, next);
      }
    }

    // --- Live-fire drill: a scripted intrusion gets engaged, then fails ---
    if (!threat) {
      threatTimer -= dtMs;
      if (threatTimer <= 0) {
        drillSeq += 1;
        threat = {
          id: `drill-${drillSeq}`,
          origin: DRILL_ORIGINS[Math.floor(Math.random() * DRILL_ORIGINS.length)],
          phase: 'inbound', // inbound -> engaged -> neutralized
          t: 0,
        };
        threatTimer += between(9500, 16000);
        markersVersion += 1;
        events.push({ type: 'drill-detected', id: threat.id, label: threat.origin.label });
      }
    } else {
      threat.t += dtMs;
      const { phase, t } = threat;
      if (phase === 'inbound' && t > 1900) {
        threat.phase = 'engaged';
        threat.t = 0;
        markersVersion += 1;
        events.push({ type: 'drill-engaged', id: threat.id, label: threat.origin.label });
      } else if (phase === 'engaged' && t > 1600) {
        threat.phase = 'neutralized';
        threat.t = 0;
        neutralized += 1;
        markersVersion += 1;
        events.push({ type: 'drill-neutralized', id: threat.id, label: threat.origin.label, total: neutralized });
      } else if (phase === 'neutralized' && t > 1500) {
        threat = null;
        markersVersion += 1;
      }
    }
  }

  function threatColor() {
    if (!threat) return null;
    if (threat.phase === 'inbound') return PALETTE.threat;
    if (threat.phase === 'engaged') return lerpRGB(PALETTE.threat, PALETTE.threatFading, 0.5);
    return lerpRGB(PALETTE.threatFading, PALETTE.threatDone, Math.min(threat.t / 1500, 1));
  }

  // Line-free by design: the only arc ever drawn is the live drill streak.
  function buildArcs() {
    const color = threatColor();
    if (!threat || !color) return [];
    return [{ from: threat.origin.location, to: HQ, id: threat.id, color }];
  }

  function buildMarkers() {
    const markers = [{
      location: HQ,
      size: 0.062,
      color: threat ? PALETTE.hqAlert : PALETTE.hq,
      id: 'nairobi',
    }];
    for (const hub of HUBS) {
      const flash = hubFlashes.get(hub.id) ?? 0;
      markers.push({
        location: hub.location,
        size: 0.03,
        color: flash > 0 ? lerpRGB(PALETTE.marker, PALETTE.hubHot, ease(flash)) : PALETTE.marker,
        id: hub.id,
      });
    }
    if (threat && threat.phase !== 'neutralized') {
      markers.push({
        location: threat.origin.location,
        size: 0.05,
        color: PALETTE.threat,
        id: `${threat.id}-origin`,
      });
    }
    return markers;
  }

  function takeEvents() {
    const out = events.slice();
    events.length = 0;
    return out;
  }

  return {
    step,
    buildArcs,
    buildMarkers,
    takeEvents,
    markersVersion: () => markersVersion,
    neutralizedCount: () => neutralized,
  };
}
