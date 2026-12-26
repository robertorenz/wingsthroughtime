import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, sharp } from './parts';

/**
 * FMA IAe 33 Pulqui II (1950): 10.6 m span, 11.68 m long. Argentina's own swept-wing jet,
 * drawn in Córdoba by the man who made the Fw 190: a fat round body for a fat round
 * engine, wings on its shoulders, and a tail that leans back as if in a gale.
 */
const POST = 9.7, Y = 0.42, TIP = 5.3;
const BARE = { c: '#c3c9cc', r: 0.3, m: 0.55 }, SKY = '#74acd6', WHITE = '#f1efe6', RED = '#b22a26';
const bare = 0xc3c9cc, dull = 0xaeb5b9, sky = 0x74acd6, INK = '#23292e';
const body = sections([
  oval(0, 0.44, 0.42, -0.46), oval(0.5, 0.54, 0.54, -0.58), oval(1.6, 0.66, 0.7, -0.72), oval(3.2, 0.74, 0.82, -0.8), oval(5.4, 0.76, 0.84, -0.78, 0.02), oval(7.4, 0.62, 0.74, -0.58, 0.06), oval(8.9, 0.44, 0.58, -0.36, 0.1), oval(POST, 0.35, 0.48, -0.26, 0.11),
]);
const W = cranked([[0.4, 3.0], [5.05, 7.2], [TIP, 7.6]], [[0.4, 6.3], [5.05, 8.85], [TIP, 8.85]], 0.42);
const flash = (r: Parameters<typeof panels>[0]): void => r.fill((c) => { for (const [z, v] of [[0, 0.02], [3.1, 0.16], [2.95, 0.03], [8.6, 0.14], [2.6, -0.14], [2.75, -0.01], [0, -0.12]]) c.lineTo(z, v); }, { c: RED, r: 0.35 });

export const PULQUI2: Airframe = {
  key: 'pulqui2', insignia: 'argentina', scale: 0.98, offset: V(0, 1.16, -5.1), body, post: POST, metal: [0, 0.9], girth: 1.45, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: -0.012, thick: 0.08, camber: 0.004, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 3.0, x1: 4.9, chord: 0.44 }, top: { x: 3.7, f: 0.48, r: 0.42 }, under: { x: 3.7, f: 0.48, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.55, half: 0.5, width: 0.33, depth: 0.85 },
  canopy: {
    frame: bare, blown: true, frames: [1.98, 2.16],
    keys: [oval(1.45, 0.17, 0.68, 0.52, 0.58, 2.8, 2), oval(1.98, 0.36, 1.1, 0.54, 0.64, 2.5, 2), oval(2.6, 0.41, 1.3, 0.6, 0.72, 2.1, 2), oval(3.3, 0.38, 1.24, 0.66, 0.78, 2, 2), oval(4.7, 0.13, 0.94, 0.74, 0.82, 2, 2)],
  },
  tail: {
    hingeZ: 11.15, y: 2.42, rudderY: 0.7, post: 9.55, rake: 0.72, thick: 0.09,
    stab: sharp([0.04, 10.35], [1.55, 11.05], [1.62, 11.14], [0.04, 11.14]),
    elev: sharp([0.06, 11.17], [1.62, 11.17], [1.6, 11.5], [0.06, 11.55]),
    fin: sharp([6.6, 0.68], [8.0, 0.95], [10.2, 2.42], [11.05, 2.42], [9.55, 0.7], [9.5, 0.35], [6.6, 0.35]),
    rudder: sharp([9.6, 0.72], [10.95, 2.26], [11.55, 2.26], [10.5, 0.72]),
  },
  side: { z: 6.9, y: 0.12, r: 0.3 },
  retract: { x: 0.98, y: -1.42, z: 5.4, r: 0.36, top: -0.4, door: bare, leg: 0.06, third: { y: -1.45, z: 1.4, r: 0.26, top: -0.5 } },
  muzzles: [V(-0.42, -0.5, 0.7), V(0.42, -0.5, 0.7)],
  paint: {
    seed: 1951, tape: ['#c3c9cc', '#b9c0c3'],
    top: (r) => r.base(BARE), under: (r) => r.base({ c: '#b9c0c3', r: 0.34, m: 0.5 }),
    flank: (r) => { r.base(BARE); panels(r, [1.9, 3.4, 5.2, 6.4, 7.9], [-0.3, 0.42]); flash(r); r.text('PULQUI II', 3.3, -0.34, 0.26, INK); r.rect(9.1, -2, 10, 2, { c: '#7d7a75', r: 0.4, m: 0.6 }); },
    metal: (r) => { r.base(BARE); flash(r); r.rect(-1, -2, 0.12, 2, { c: RED, r: 0.35 }); panels(r, [0.86], []); },
    vert: (r) => {
      r.base(BARE);
      [SKY, WHITE, SKY].forEach((c, i) => r.fill((k) => { const a = 9.6 + i * 0.32; k.moveTo(a, 0.6); k.lineTo(a + 1.6, 2.42); k.lineTo(a + 1.96, 2.42); k.lineTo(a + 0.36, 0.6); }, { c, r: 0.4 })); // the flag, blown back with the rudder
      r.fill((c) => c.arc(10.75, 1.45, 0.11, 0, 7), { c: '#d9a52a', r: 0.4 });
      r.text('IA-33', 8.65, 1.05, 0.2, INK);
    },
    horiz: (r) => r.base(BARE),
  },
  low: {
    hull: [[0, 0xb22a26], [0.12, bare], [0.9, dull], [1.6, bare], [3.2, dull], [5.4, bare], [7.4, dull], [8.9, 0x7d7a75]],
    art: [{ z: [0.9, 1.6], pts: [[0.92, 0.1], [1.58, 0.12], [1.58, -0.08], [0.92, -0.1]], color: 0xb22a26 }, { z: [1.6, 3.2], pts: [[1.62, 0.12], [3.1, 0.16], [2.6, -0.1], [1.62, -0.08]], color: 0xb22a26 }],
    wing: [bare, dull], under: dull, tailplane: bare, fin: bare, rudder: [sky, 0xf1efe6, sky],
  },
  fit: (b) => {
    b.rod(0.4, 0.02, 'inside', 'z', 0, -0.02, 0.06); b.box(0.04, 0.8, 0.5, bare, 0, -0.02, 0.26); // splitter in the mouth
    b.turned([[0.4, 0.06], [0.42, 0], [0.45, -0.02], [0.47, 0.06]], 0xb22a26);
    b.fairing([oval(3.6, 0.26, 1.12, 0.7), oval(5.2, 0.22, 1.06, 0.66), oval(7.6, 0.06, 0.86, 0.6)], bare);
    b.rod(0.32, 0.4, 0x5d5a57, 'z', 0, 0.11, POST + 0.14, 0.35); b.rod(0.28, 0.02, 'inside', 'z', 0, 0.11, POST + 0.35); b.glow(0, 0.11, POST + 0.37, 0.21); b.flame(0, 0.11, POST + 0.4, 1.2, 0.2);
    b.blob(0.07, 0.07, 0.55, bare, 0, 2.44, 11.0);
    for (const s of [-1, 1] as const) {
      for (const [x, y, z] of [[0.46, -0.34, 1.3], [0.38, -0.52, 1.5]]) { b.rod(0.03, 0.7, 'gun', 'z', s * x, y, z - 0.5); b.box(0.08, 0.08, 0.5, 'inside', s * (x + 0.04), y, z); } // staggered cannon
      b.on(s);
      for (const x of [2.55, 4.1]) { const a = b.at(0, s, x, 0.06, true), q = b.at(0, s, x, 0.8, true); b.box(0.02, 0.13, q.z - a.z, dull, a.x, a.y + 0.06, (a.z + q.z) / 2); } // fences, added to calm the stall
      const p = b.at(0, s, 5.15, 0.2, true); b.blob(0.05, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
