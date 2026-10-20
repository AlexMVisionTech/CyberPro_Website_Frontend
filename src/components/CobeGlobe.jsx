import { useEffect, useRef } from 'react';
import createGlobe from 'cobe';

// Cobe globe (after the eldoraui registry demo), wired to the hero's
// shared `rotation` state: dragging the globe, its auto-spin, and the
// annotation tethers all move from one source of truth.
//
// Network treatment: every node is joined to the center logo by a
// tapered hairline, drawn with cobe's own projection math so the lines
// track the markers exactly. Palette contract: azure for the field
// nodes, crimson reserved for the Nairobi HQ. Two hues, no more.

const hexToRgb = (hex) => {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
};

const NODE_COLOR = hexToRgb('#7dd3fc');   // azure — field nodes
const HQ_COLOR = hexToRgb('#ff5f6f');    // crimson — Nairobi HQ

const MARKERS = [
  { location: [-1.29, 36.82], size: 0.06, color: HQ_COLOR },    // Nairobi HQ
  { location: [51.51, -0.13], size: 0.045, color: NODE_COLOR }, // London
  { location: [25.2, 55.27], size: 0.045, color: NODE_COLOR },  // Dubai
  { location: [40.71, -74.01], size: 0.045, color: NODE_COLOR }, // New York
  { location: [1.35, 103.82], size: 0.045, color: NODE_COLOR }, // Singapore
  { location: [-33.92, 18.42], size: 0.04, color: NODE_COLOR }, // Cape Town
];

const THETA = 0.2;
const ELEVATION = 0.02;

export default function CobeGlobe({ rotation }) {
  const canvasRef = useRef(null);
  const rotationRef = useRef(rotation);
  rotationRef.current = rotation;

  useEffect(() => {
    const canvas = canvasRef.current;
    const size = canvas.offsetWidth * 2;
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: size,
      height: size,
      phi: 0,
      theta: THETA,
      mapSamples: 16000,
      mapBrightness: 1.4,
      mapBaseBrightness: 0.05,
      diffuse: 3,
      dark: 1.3,
      baseColor: hexToRgb('#ffffff'),
      markerColor: NODE_COLOR,
      glowColor: hexToRgb('#7dd3fc'),
      markers: MARKERS,
      markerElevation: ELEVATION,
      opacity: 1,
      scale: 1.0,
      offset: [0, 0],
    });

    // Cobe v2 has no internal loop: drive it ourselves, feeding the
    // hero's shared rotation state so drag, auto-spin and the Fig.
    // 01-03 tethers all move from one source of truth.
    let frame;

    const renderLoop = () => {
      const cssSize = canvas.offsetWidth;
      globe.update({
        width: cssSize * 2,
        height: cssSize * 2,
        phi: (rotationRef.current * Math.PI) / 180,
      });
      frame = requestAnimationFrame(renderLoop);
    };
    frame = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(frame);
      globe.destroy();
    };
  }, []);

  return (
    <div className="hero__globe-scene cobe-scene" aria-label="Rotating three-dimensional Cyberpro network globe">
      <span className="cobe-glass" aria-hidden="true" />
      <canvas ref={canvasRef} className="cobe-globe" />
      <span className="hero__globe-network-brand cobe-brand"><img src="/logo%20blue.jpg" alt="Cyberpro" /></span>
    </div>
  );
}
