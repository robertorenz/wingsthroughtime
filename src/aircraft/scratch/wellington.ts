import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, spinner, tapered } from './parts';
import type { Region } from './paint';

/**
 * Vickers Wellington (1938): 26.3 m span, 19.7 m long. Under the cloth is a
 * basket of crossed metal strips, so strong that it flew home with great holes
 * in it. Crews called it the Wimpy. Shown in the black of Bomber Command.
 */
const POST = 18.2, ENG = 3.35, LE = 5.3, Y = -0.1, RISE = 0.05;
const EARTH = '#6d5c41', GREEN = '#4c5a40', BLACK = '#25272a', DULL = '#a53a30', PALE = '#cfcbbd';
const earth = 0x736246, green = 0x515f45, black = 0x2b2e31, WINDOW = 0x9db4bf;
const body = sections([
  oval(0.45, 0.5, 0.42, -0.74, -0.14), oval(1.0, 0.68, 0.72, -1.0, -0.1), oval(2.4, 0.84, 1.2, -1.32, -0.06), oval(5, 0.9, 1.34, -1.42, -0.04), oval(10, 0.88, 1.3, -1.3, 0), oval(14, 0.6, 1.12, -0.62, 0.24), oval(17, 0.42, 0.98, -0.1, 0.44), oval(POST, 0.4, 0.92, 0.04, 0.48),
]);
const W = tapered({ root: 4.6, tipChord: 1.45, tip: 13.13, last: 12.3, sweep: 0.1, round: 0.4 });
const podY = Y + RISE * ENG - 0.15, podZ = 3.6;
/** The geodetic lattice showing through the cloth. */
const lattice = (r: Region, step: number): void => {
  const { u0, u1, v0, v1 } = r.m, lo = Math.min(u0, u1), hi = Math.max(u0, u1), h = v1 - v0;
  for (let u = lo - h; u < hi + h; u += step) for (const d of [1, -1]) r.line((c) => { c.moveTo(u, d > 0 ? v0 : v1); c.lineTo(u + h, d > 0 ? v1 : v0); }, 0.035, { c: 'rgba(12,14,12,0.24)', h: 0.62 });
};

export const WELLINGTON: Airframe = {
  key: 'wellington', insignia: 'rafB', scale: 0.52, offset: V(0, 1.2, -4.6), body, post: POST, metal: [0.45, 1.5], girth: 2.4,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 12.3, 0.9), taut: true,
    aileron: { x0: 8.0, x1: 12.1, chord: 0.55 }, top: { x: 9.9, f: 0.46, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 3.5, half: 0.5, width: 0.4, depth: 0.9 },
  canopy: {
    frame: green, frames: [2.75, 3.3, 3.9, 4.5],
    keys: [oval(2.2, 0.3, 1.18, 0.95, 1.02, 2.6, 2), oval(2.75, 0.52, 1.75, 1.0, 1.1, 2.6, 2), oval(3.6, 0.56, 1.92, 1.08, 1.18, 2.5, 2), oval(4.5, 0.5, 1.8, 1.12, 1.22, 2.4, 2), oval(5.6, 0.2, 1.42, 1.2, 1.28, 2, 2)],
  },
  tail: {
    hingeZ: 16.6, y: 0.62, rudderY: 0.9, post: 17.0, thick: 0.16,
    stab: [[0.2, 14.3, 1], [2.6, 14.7], [4.0, 15.2], [4.5, 15.8], [4.55, 16.57, 1], [0.2, 16.57, 1]],
    elev: [[0.45, 16.63, 1], [4.55, 16.63, 1], [4.3, 17.2], [3.2, 17.55], [0.8, 17.6, 1]],
    fin: [[12.4, 1.0, 1], [14.2, 1.7], [15.4, 3.6], [16.1, 4.5], [16.6, 4.75], [16.97, 4.78, 1], [16.97, 0.7, 1]],
    rudder: [[17.03, 0.95, 1], [17.03, 4.78, 1], [17.6, 4.5], [18.15, 3.5], [18.3, 2.2], [18.1, 1.3], [17.7, 0.95]],
  },
  side: { z: 11.2, y: 0.2, r: 0.68, kind: 'rafA1' },
  retract: { x: ENG, y: -2.55, z: 6.0, r: 0.62, top: -0.3, door: black, leg: 0.1, third: { y: -0.75, z: 15.8, r: 0.26, top: 0 } },
  muzzles: [V(-0.16, -0.14, -0.5), V(0.16, -0.14, -0.5)],
  prop: { radius: 1.92, z: podZ - 0.3, x: ENG, y: podY, blades: 3, tip: 0xd8b23c },
  paint: {
    seed: 1938, tape: [GREEN, BLACK],
    top: (r) => { camo(r, [EARTH, GREEN], 2.4, 0.7, 1, 0.72); lattice(r, 0.7); }, under: (r) => { r.base({ c: BLACK, r: 0.76 }); lattice(r, 0.7); },
    flank: (r) => {
      camo(r, [EARTH, GREEN], 2.4, 0.6, 1, 0.72); belly(r, body, BLACK, 0.95);
      lattice(r, 0.66);
      r.text('KX', 9.35, 0.08, 1.0, DULL); r.text('T', 13.0, -0.02, 0.95, DULL);
      for (let i = 0; i < 9; i++) r.rect(6.3 + (i % 9) * 0.17, 0.05, 6.38 + (i % 9) * 0.17, 0.27, { c: PALE }); // raids flown
      for (let z = 5.6; z < 13; z += 0.95) r.fill((c) => c.rect(z, 0.62, 0.42, 0.24), { c: '#8ca4ae', r: 0.2 });
    },
    metal: (r) => { camo(r, [EARTH, GREEN], 2.4, 0.6, 1, 0.72); belly(r, body, BLACK, 0.7); },
    vert: (r) => { camo(r, [GREEN, EARTH], 2.0, 0.5, 1, 0.72); lattice(r, 0.66); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(15.6 + i * 0.3, 1.6, 15.9 + i * 0.3, 2.5, { c })); },
    horiz: (r) => { camo(r, [EARTH, GREEN], 2.0, 0.5, 1, 0.72); lattice(r, 0.66); },
  },
  low: {
    hull: [[0.45, green], [1.0, earth], [2.4, green], [5, earth], [7.5, green], [10, earth], [12, green], [14, earth], [17, green]], belly: black,
    wing: [green, earth], under: black, tailplane: earth, fin: green, rudder: [earth],
  },
  fit: (b) => {
    // ---- a power-driven turret at each end
    b.blob(0.52, 0.56, 0.52, 'glass', 0, -0.15, 0.42); b.blob(0.42, 0.5, 0.5, 'glass', 0, 0.48, 18.35);
    b.rod(0.5, 0.12, black, 'y', 0, -0.62, 0.5); b.rod(0.4, 0.1, black, 'y', 0, 0.06, 18.35);
    b.facets([...pane(body, 1.2, 1.75, 2.3, 2.75, 2), ...pane(body, 9.0, 9.8, 0.9, 1.15, 2)], WINDOW);
    for (const x of [-0.16, 0.16]) { b.rod(0.035, 0.9, 'gun', 'z', x, -0.14, -0.3); for (const y of [0.4, 0.56]) b.rod(0.032, 0.8, 'gun', 'z', x, y, 19.0); }
    b.strut(V(0, 1.3, 6.2), V(0, 2.0, 6.4), 0.035, green, 2); b.wire(V(0, 1.98, 6.4), V(0, 4.7, 16.6));
    b.fairing([oval(5.6, 0.1, 1.5, 1.2, 1.3), oval(6.6, 0.3, 1.85, 1.2, 1.35), oval(7.6, 0.24, 1.75, 1.2, 1.3), oval(8.5, 0.05, 1.4, 1.2, 1.3)], green); // direction-finding loop
    for (const p of b.props) b.turned(spinner(0.32, 0.55, 0.2), black, 0, p);
    for (const s of [-1, 1] as const) {
      radialPod(b, s * ENG, podY, podZ, 1.12, black, 'copper');
      for (const q of [-1, 1]) b.flame(s * ENG + q * 0.84, podY - 0.25, podZ + 1.6, 0.5, 0.055);
      const p = b.at(0, s, 12.4, 0.22, true);
      b.blob(0.1, 0.08, 0.18, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
    }
  },
};
