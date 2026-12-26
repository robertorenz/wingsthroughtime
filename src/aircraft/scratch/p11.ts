import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * PZL P.11c (1934): 10.72 m span, 7.55 m long. Puławski's gull wing: thin at the
 * root, so that the pilot sees over it, thickest where the struts meet it. Ribbed
 * metal skin, legs like scissors, and the chequerboard of Poland.
 */
const POST = 6.65, LE = 1.35, Y = 0.5, KNEE = 1.35;
const KHAKI = '#74704a', BLUE = '#9db4bf', WHITE = '#ece9df', LINE = 'rgba(30,28,18,0.3)';
const khaki = 0x7c784f, dull = 0x6d6944, blue = 0x9db4bf, dark = 0x3c3f3c;
const body = sections([
  oval(0.75, 0.55, 0.55, -0.55), oval(1.5, 0.54, 0.58, -0.62, 0, 2, 2.3), oval(2.6, 0.47, 0.6, -0.62, 0.02, 2, 2.5), oval(3.5, 0.41, 0.68, -0.52, 0.06, 1.9, 2.4), oval(4.3, 0.31, 0.62, -0.38, 0.1), oval(5.6, 0.16, 0.45, -0.15, 0.15), oval(POST, 0.04, 0.34, 0.04, 0.19),
]);
const W = tapered({ root: 1.75, tipChord: 1.45, tip: 5.36, last: 4.7, sweep: 0.03, round: 0.42 });
/** Up from the fuselage to the knee, then level. */
const bend = (x: number): number => 0.4 * (1 - Math.max(0, 1 - x / KNEE) ** 1.5) - 0.012 * Math.max(0, x - KNEE);

export const P11: Airframe = {
  key: 'p11', insignia: 'poland', scale: 0.98, offset: V(0, 1.24, -2.5), body, post: POST, metal: [0.75, 1.5], girth: 1.1, flex: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.12, camber: 0.016, spars: [0.2, 0.68], ribs: ribsAt(0, 4.7, 0.3), cuts: [0.45, 0.9, KNEE, 2.6], taut: true,
    aileron: { x0: 2.8, x1: 4.6, chord: 0.38 }, top: { x: 3.75, f: 0.45, r: 0.44 }, under: { x: 3.75, f: 0.45, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 3.25, half: 0.44, width: 0.29 },
  tail: {
    hingeZ: 6.0, y: 0.34, rudderY: 0.18,
    stab: [[0.03, 5.1, 1], [1.0, 5.3], [1.6, 5.55], [1.75, 5.8], [1.78, 5.988, 1], [0.03, 5.988, 1]],
    elev: [[0.05, 6.012, 1], [1.78, 6.012, 1], [1.7, 6.3], [1.3, 6.46], [0.5, 6.5], [0.12, 6.36, 1]],
    fin: [[5.3, 0.4, 1], [5.8, 0.74], [6.2, 1.12], [6.45, 1.22], [POST - 0.012, 1.24, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 1.24, 1], [POST + 0.25, 1.16], [POST + 0.42, 0.88], [POST + 0.48, 0.46], [POST + 0.4, 0.06], [POST + 0.18, -0.1]],
  },
  muzzles: [V(-0.5, 0.16, 0.6), V(0.5, 0.16, 0.6)],
  prop: { radius: 1.35, z: 0.1 },
  rudderMark: { z: 6.6, y: 0.72, r: 0.24 },
  paint: {
    seed: 11, tape: [KHAKI, BLUE],
    top: (r, w) => { r.base({ c: KHAKI, r: 0.62 }); for (let x = 0.3; x < 5.2; x += 0.16) r.line((c) => { c.moveTo(x, -w.lead(x)); c.lineTo(x, -w.trail(x)); }, 0.03, { c: LINE, h: 0.35 }); },
    under: (r, w) => { r.base({ c: BLUE, r: 0.62 }); for (let x = 0.3; x < 5.2; x += 0.16) r.line((c) => { c.moveTo(x, -w.lead(x)); c.lineTo(x, -w.trail(x)); }, 0.03, { c: 'rgba(40,56,64,0.25)', h: 0.35 }); },
    flank: (r) => {
      r.base({ c: KHAKI, r: 0.62 }); belly(r, body, BLUE, 0.12); panels(r, [2.3, 4.05, 4.8, 5.6], [0.3]);
      r.text('10', 4.45, 0.06, 0.38, WHITE);
      r.fill((c) => c.arc(5.2, 0.12, 0.14, 0, 7), { c: WHITE }); r.fill((c) => { c.moveTo(5.1, 0.04); c.lineTo(5.2, 0.24); c.lineTo(5.3, 0.04); }, { c: '#2c4f86' });
      r.stain(1.9, -0.25, 1.4, 0, 0.12, '28,24,18', 0.45);
    },
    metal: (r) => { r.base({ c: KHAKI, r: 0.6 }); belly(r, body, BLUE, 0.12); r.screws(0.82, -1, 0.82, 1); r.screws(1.44, -1, 1.44, 1); },
    vert: (r) => r.base({ c: KHAKI, r: 0.62 }), horiz: (r) => r.base({ c: KHAKI, r: 0.62 }),
  },
  low: {
    hull: [[0.75, khaki], [1.5, dull], [2.6, khaki], [3.5, dull], [4.3, khaki], [5.6, dull]], belly: blue,
    wing: [khaki, dull], under: blue, tailplane: khaki, fin: dull, rudder: [khaki],
  },
  fit: (b) => {
    b.radial(0.56, 9, 0.5);
    b.turned([[0.6, 0.36], [0.62, 0.27], [0.67, 0.24], [0.71, 0.32], [0.71, 0.62], [0.66, 0.74]], dark); // a narrow ring round the cylinders
    b.rod(0.52, 0.01, 'inside', 'z', 0, 0, 0.74);
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 9; b.blob(0.1, 0.1, 0.24, khaki, 0.62 * Math.cos(a), 0.62 * Math.sin(a), 0.62); }
    b.rod(0.14, 0.4, 'steel', 'z', 0, 0, 0.3);
    b.turned([[0.02, -0.14], [0.1, -0.11], [0.14, -0.02], [0.15, 0.1]], 'steel', 0, b.props[0]);
    b.fairing([oval(2.55, 0.1, 0.66, 0.5), oval(2.82, 0.26, 0.92, 0.5, 0.64, 2.4, 2), oval(2.92, 0.27, 0.94, 0.52, 0.64, 2.4, 2)], 'glass');
    b.fairing([oval(3.7, 0.16, 0.9, 0.5, 0.7), oval(4.3, 0.1, 0.74, 0.44), oval(5.1, 0.02, 0.5, 0.4)], khaki);
    b.strut(V(0, 0.4, 3.2), V(0, 0.4, 3.0), 0.02, 'steel');
    for (const s of [-1, 1] as const) {
      for (const [f, z] of [[0.2, 1.9], [0.68, 2.75]] as const) b.strut(V(s * 0.45, -0.32, z), b.at(0, s, 2.5, f, false), 0.032, khaki, 2.4); // wing struts
      // Each wheel hangs from a leg that crosses to a spring inside the body.
      const hub = V(s * 0.86, -1.42, 1.7);
      b.strut(V(-s * 0.05, -0.62, 1.62), hub, 0.055, khaki, 2); b.strut(V(s * 0.44, -0.5, 1.75), hub, 0.05, khaki, 2); b.strut(V(s * 0.3, -0.6, 2.6), hub, 0.035, khaki, 2);
      b.wheel(s * 0.94, -1.44, 1.7, 0.38, 0x6d6944);
      b.rod(0.03, 1.1, 'gun', 'z', s * 0.52, 0.16, 1.2);
      b.rod(0.045, 0.7, 0x4a3c32, 'z', s * 0.44, -0.36, 1.5); b.flame(s * 0.44, -0.36, 1.9, 0.36, 0.045);
      b.wire(V(s * 1.5, 0.36, 5.8), V(0, 1.0, 6.4)); b.strut(V(s * 0.15, -0.02, 5.7), V(s * 1.0, 0.32, 5.7), 0.018, khaki, 2);
      b.on(s); const p = b.at(0, s, 5.05, 0.3, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0);
    }
    b.strut(V(0, 0.0, 6.0), V(0, -0.3, 6.5), 0.03, 'steel', 2);
  },
};
