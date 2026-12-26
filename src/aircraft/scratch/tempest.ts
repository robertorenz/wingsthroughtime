import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner } from './parts';

/**
 * Hawker Tempest V (1944): 12.5 m span, 10.26 m long. The Typhoon's body behind the
 * same enormous chin, on a new thin wing with the curve of a Spitfire's, and a
 * longer fin. No. 3 Squadron, just after chasing flying bombs all summer.
 */
const POST = 8.95, LE = 2.25, Y = -0.44, TIP = 6.25, ROOT = 2.95;
const GREY = '#66727b', GREEN = '#4c5b45', PALE = '#9aa6ad', SKY = '#b7c6b4', BLACK = '#1d1e20', WHITE = '#e6e4dc';
const grey = 0x707d86, green = 0x56664e, pale = 0x9aa6ad, sky = 0xb7c6b4;
const body = sections([
  oval(0, 0.42, 0.42, -0.46, 0), oval(0.9, 0.52, 0.54, -0.68, 0, 2.2), oval(2.3, 0.56, 0.64, -0.76, 0, 2.2, 2.4), oval(3.5, 0.56, 0.75, -0.74, 0, 2.1, 2.4), oval(4.7, 0.5, 0.78, -0.65, 0.02, 2, 2.3), oval(5.9, 0.4, 0.7, -0.48, 0.05), oval(7.5, 0.23, 0.52, -0.24, 0.11), oval(POST, 0.05, 0.4, 0.04, 0.2),
]);
/** Half an ellipse with blunt ends. */
const c = (x: number): number => ROOT * Math.max(0.03, 1 - (x / TIP) ** 2.5) ** 0.6;
const bend = (x: number): number => 0.05 * (x - 2.1 + Math.sqrt((x - 2.1) ** 2 + 0.04)) - 0.02 * x;
const wingY = (x: number): number => Y + bend(x);
const bars = (r: Parameters<typeof panels>[0], at: number, w: number, v0: number, v1: number): void => { for (let i = 0; i < 5; i++) r.rect(at + i * w, v0, at + (i + 1) * w, v1, { c: i % 2 ? BLACK : WHITE }); };

export const TEMPEST: Airframe = {
  key: 'tempest', insignia: 'rafB', scale: 0.93, offset: V(0, 1.34, -3.75), body, post: POST, metal: [0, 0.06], girth: 1.35, flex: true,
  wings: [{
    chord: ROOT, tip: TIP, lead: (x) => 0.36 * (ROOT - c(x)), trail: (x) => ROOT - 0.64 * (ROOT - c(x)), y: Y, le: LE, bend, thick: 0.12, camber: 0.008, spars: [0.3, 0.7], ribs: ribsAt(0, 5.7, 0.4), taut: true, cuts: [1.2, 2.1, 2.9],
    aileron: { x0: 3.5, x1: 5.4, chord: 0.42 }, top: { x: 4.65, f: 0.5, r: 0.58 }, under: { x: 4.65, f: 0.5, r: 0.5, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 4.1, half: 0.46, width: 0.31, depth: 0.85 },
  canopy: {
    frame: green, frames: [3.57, 3.75], blown: true,
    keys: [oval(3.12, 0.2, 0.76, 0.54, 0.6, 2.8, 2), oval(3.6, 0.34, 1.18, 0.54, 0.6, 2.5, 2), oval(4.15, 0.38, 1.34, 0.56, 0.62, 2.1, 2), oval(4.85, 0.34, 1.24, 0.56, 0.64, 2, 2), oval(5.8, 0.12, 0.8, 0.56, 0.64, 2, 2)],
  },
  tail: {
    hingeZ: 8.55, y: 0.36, rudderY: 0.24,
    stab: [[0.03, 7.35, 1], [1.2, 7.55], [2.05, 7.85], [2.3, 8.15], [2.34, 8.538, 1], [0.03, 8.538, 1]],
    elev: [[0.05, 8.562, 1], [2.34, 8.562, 1], [2.22, 8.95], [1.6, 9.14], [0.6, 9.2], [0.16, 9.04, 1]],
    fin: [[6.1, 0.66, 1], [7.1, 0.86], [7.9, 1.3], [8.35, 1.86], [8.65, 2.06], [POST - 0.012, 2.1, 1], [POST - 0.012, 0.15, 1]],
    rudder: [[POST + 0.012, 0.02, 1], [POST + 0.012, 2.1, 1], [POST + 0.36, 2.0], [POST + 0.7, 1.52], [POST + 0.82, 0.92], [POST + 0.72, 0.36], [POST + 0.42, 0.04]],
  },
  retract: { x: 2.1, y: -1.5, z: 2.7, r: 0.4, top: -0.55, door: pale, leg: 0.06, third: { y: -0.5, z: 8.2, r: 0.16, top: 0 } },
  muzzles: [2.35, 2.65].flatMap((x) => [V(-x, wingY(x), 1.9), V(x, wingY(x), 1.9)]),
  prop: { radius: 2.1, z: -0.2, blades: 4, tip: 0xc9a227 },
  side: { z: 6.25, y: 0.08, r: 0.4, kind: 'rafA1' },
  paint: {
    seed: 1702, tape: [GREY, PALE],
    top: (r, w) => { camo(r, [GREY, GREEN], 1.6, 0.7, 2); r.line((k) => { for (const x of [3.0, 4, 5, 5.7]) k.lineTo(x, -w.lead(x) - 0.02); }, 0.1, { c: '#d3a92f' }); },
    under: (r) => { r.base({ c: PALE, r: 0.58 }); bars(r, 2.9, 0.2, -9, 1); },
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.6, 0.7, 2); belly(r, body, PALE, 0.3); r.rect(7.55, -2, 7.95, 2, { c: SKY }); bars(r, 6.72, 0.16, -2, 0.02);
      panels(r, [0.8, 1.9, 2.9, 4.9, 5.7, 7.1], [-0.2, 0.3]);
      r.text('JF', 5.15, 0.02, 0.52, SKY); r.text('E', 7.05, 0.26, 0.4, SKY);
      r.stain(1.7, 0.16, 2.3, -0.06, 0.16, '24,22,18', 0.55);
    },
    metal: (r) => r.base({ c: SKY, r: 0.5 }),
    vert: (r) => { camo(r, [GREY, GREEN], 1.3, 0.5, 2); ['#9c3226', '#e9e4d6', '#24365f'].forEach((k, i) => r.rect(8.2 + i * 0.2, 0.66, 8.4 + i * 0.2, 1.28, { c: k })); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.3, 0.5, 2),
  },
  low: {
    hull: [[0, green], [0.9, grey], [2.3, green], [3.5, grey], [4.7, green], [5.9, grey], [7.5, sky], [7.95, green]], belly: pale,
    wing: [green, grey], under: pale, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.42, 0.78, 0.2), sky, 0, b.props[0]);
    exhausts(b, 0.66, 6, 0.19, (z) => 0.47 + z * 0.04, 0.2);
    b.fairing([oval(0.12, 0.4, -0.15, -1.08, -0.62, 2.6, 2.3), oval(0.5, 0.47, -0.1, -1.2, -0.62, 2.8, 2.4), oval(1.5, 0.49, -0.1, -1.16, -0.6, 2.8, 2.5), oval(2.5, 0.36, -0.2, -0.92, -0.6, 2.6, 2.5), oval(3.1, 0.1, -0.4, -0.76, -0.62)], grey);
    b.blob(0.33, 0.38, 0.02, 'inside', 0, -0.65, 0.11); b.blob(0.13, 0.13, 0.05, 'steel', 0, -0.65, 0.1);
    b.strut(V(0, 0.68, 6.1), V(0, 1.25, 6.2), 0.016, 'gun', 1.4);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [2.35, 2.65]) b.rod(0.034, 0.36, 'gun', 'z', s * x, wingY(x) + 0.02, LE + 0.06); // the short Mark V cannon barely show
      const t = b.at(0, s, 3.4, 0.42, false), T = (dz: number, r: number) => oval(t.z + dz, r, t.y - 0.42 + r, t.y - 0.42 - r); // long-range tank
      b.box(0.08, 0.3, 0.9, 'glass', t.x, t.y - 0.14, t.z);
      b.fairing([T(-1.5, 0.03), T(-0.9, 0.2), T(0, 0.26), T(0.9, 0.2), T(1.7, 0.03)], pale, t.x);
      const p = b.at(0, s, 5.85, 0.3, true); b.blob(0.06, 0.04, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
