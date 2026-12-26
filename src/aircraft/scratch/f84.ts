import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Republic F-84G Thunderjet (1951): 11.1 m span, 11.6 m long. A stovepipe with wings:
 * a round mouth at one end, a round tail at the other, tanks on the wingtips and
 * all of Korea for a runway.
 */
const POST = 10.35, Y = -0.18, RISE = 0.06, TIP = 5.36;
const METAL = { c: '#c0c6ca', r: 0.32, m: 0.65 }, RED = { c: '#b8291f', r: 0.45, m: 0 }, INK = '#1d1e20';
const silver = 0xc0c6ca, shade = 0xadb4b9, red = 0xb8291f, olive = 0x4d5640;
const body = sections([
  ring(0, 0.4, -0.02), ring(0.5, 0.54, -0.02), oval(1.8, 0.66, 0.64, -0.68), oval(3.6, 0.72, 0.78, -0.74, 0), oval(5.6, 0.73, 0.8, -0.74, 0), oval(7.6, 0.66, 0.74, -0.66, 0.02), oval(9.2, 0.52, 0.62, -0.5, 0.05), oval(POST, 0.42, 0.54, -0.36, 0.08),
]);
const W = cranked([[0, 4.1], [0.7, 4.2], [5.25, 4.75], [TIP, 4.8]], [[0, 7.2], [0.7, 7.15], [5.25, 6.35], [TIP, 6.35]], 0.4);
const tipY = Y + TIP * RISE;

export const F84: Airframe = {
  key: 'f84', insignia: 'star47', scale: 1.0, offset: V(0, 1.3, -5.2), body, post: POST, metal: [0, 1.0], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.11, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 2.9, x1: 5.0, chord: 0.42 }, top: { x: 3.9, f: 0.48, r: 0.44 }, under: { x: 3.9, f: 0.48, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 3.0, half: 0.5, width: 0.33, depth: 0.8 },
  canopy: {
    frame: shade, frames: [2.34, 2.56, 3.1, 3.55],
    keys: [oval(1.8, 0.18, 0.7, 0.5, 0.56, 2.8, 2), oval(2.34, 0.37, 1.08, 0.5, 0.58, 2.5, 2), oval(3.0, 0.42, 1.24, 0.54, 0.62, 2.1, 2), oval(3.7, 0.39, 1.18, 0.6, 0.68, 2, 2), oval(4.6, 0.14, 0.88, 0.68, 0.76, 2, 2)],
  },
  tail: {
    hingeZ: 10.4, y: 0.92, rudderY: 0.65, post: 10.5, thick: 0.08,
    stab: sharp([0.05, 9.4], [2.1, 9.85], [2.2, 10.385], [0.05, 10.385]),
    elev: sharp([0.12, 10.415], [2.2, 10.415], [2.15, 10.8], [0.3, 11.05]),
    fin: sharp([7.6, 0.64], [8.9, 0.95], [9.75, 2.2], [10.05, 2.4], [10.48, 2.4], [10.48, 0.4], [7.6, 0.4]),
    rudder: sharp([10.515, 0.6], [10.515, 2.4], [10.85, 2.34], [11.25, 0.66]),
  },
  side: { z: 6.9, y: 0.05, r: 0.36 },
  retract: { x: 1.7, y: -1.62, z: 6.0, r: 0.36, top: -0.4, door: shade, leg: 0.05, third: { y: -1.68, z: 1.5, r: 0.26, top: -0.6 } },
  muzzles: [V(-0.3, 0.5, 0.7), V(0.3, 0.5, 0.7), V(-1.1, -0.1, 4.0), V(1.1, -0.1, 4.0)],
  paint: {
    seed: 1951, tape: ['#c0c6ca', '#c0c6ca'],
    top: (r) => r.base(METAL), under: (r) => r.base(METAL),
    flank: (r) => {
      r.base(METAL); panels(r, [2.0, 3.4, 4.6, 5.9, 7.4, 8.8], [-0.35, 0.4]);
      r.fill((c) => { c.moveTo(1, 0.42); c.lineTo(2.4, 0.56); c.lineTo(2.4, 3); c.lineTo(1, 3); }, { c: '#4d5640', r: 0.75, m: 0 });
      r.text('FS-454', 5.15, 0.08, 0.36, INK); r.text('U.S. AIR FORCE', 2.95, -0.02, 0.16, INK);
      r.rect(8.05, -2, 8.5, 2, RED);
      for (const v of [0.3, 0.42]) r.fill((c) => c.ellipse(1.35, v, 0.2, 0.03, 0, 0, 7), { c: '#191a1c', h: 0.25 });
      r.stain(9.6, 0, 1.0, 0, 0.6, '40,34,28', 0.4);
    },
    metal: (r) => { r.base(METAL); r.rect(0.06, -3, 0.42, 3, RED); r.fill((c) => { c.moveTo(0.42, 0.34); c.lineTo(1.1, 0.42); c.lineTo(1.1, 3); c.lineTo(0.42, 3); }, { c: '#4d5640', r: 0.75, m: 0 }); panels(r, [0.96], []); },
    vert: (r) => { r.base(METAL); r.fill((c) => { c.moveTo(7, 1.98); c.lineTo(12, 1.98); c.lineTo(12, 3); c.lineTo(7, 3); }, RED); r.text('11051', 9.95, 1.45, 0.25, INK); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, red], [0.42, silver], [1.8, shade], [3.6, silver], [5.6, shade], [7.6, silver], [8.05, red], [8.5, silver], [9.2, shade]], wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [shade],
  },
  fit: (b) => {
    b.blob(0.35, 0.35, 0.02, 'inside', 0, -0.02, -0.005); b.box(0.05, 0.72, 0.5, silver, 0, -0.02, 0.2); // the splitter in the mouth
    b.rod(0.38, 0.5, 0x5d5a57, 'z', 0, 0.09, POST + 0.2, 0.42); b.rod(0.32, 0.02, 'inside', 'z', 0, 0.09, POST + 0.451); b.glow(0, 0.09, POST + 0.47, 0.24); b.flame(0, 0.09, POST + 0.48, 1.2, 0.2);
    b.strut(V(0, 0.8, 5.0), V(0, 1.12, 5.1), 0.02, silver, 2);
    b.rod(0.018, 0.8, 'steel', 'z', 0, 2.2, 9.4);
    for (const s of [-1, 1] as const) {
      b.rod(0.026, 0.35, 'gun', 'z', s * 0.3, 0.46, 1.0);
      b.on(s);
      { const p = b.at(0, s, 1.1, 0.03, true); b.rod(0.026, 0.3, 'gun', 'z', p.x, p.y - 0.06, p.z - 0.12); }
      b.fairing([ring(3.05, 0.03, tipY), ring(3.7, 0.22, tipY), ring(4.9, 0.31, tipY), ring(6.2, 0.29, tipY), ring(7.5, 0.13, tipY), ring(8.0, 0.03, tipY)], silver, s * (TIP - 0.08));
      b.rod(0.322, 0.26, red, 'z', s * (TIP - 0.08), tipY, 4.95, 0.322); b.box(0.5, 0.02, 0.4, silver, s * (TIP - 0.08), tipY, 7.4);
      const p = b.at(0, s, 1.75, 0.4, false); // a bomb for the railways
      b.box(0.08, 0.26, 0.8, silver, p.x, p.y - 0.1, p.z);
      const B = (dz: number, r: number) => ring(p.z + dz, r, p.y - 0.42);
      b.fairing([B(-1.0, 0.04), B(-0.6, 0.19), B(0.2, 0.2), B(1.0, 0.06)], olive, p.x); b.box(0.44, 0.02, 0.3, olive, p.x, p.y - 0.42, p.z + 0.9); b.box(0.02, 0.44, 0.3, olive, p.x, p.y - 0.42, p.z + 0.9);
      b.on(0);
    }
  },
};
