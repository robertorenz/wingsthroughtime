import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Sukhoi Su-25 (1981): 14.4 m span, 15.5 m long. The Rook: a flying tank with
 * the pilot in a bath of titanium, ten places to hang weapons, and air brakes
 * that open like a beak at the tips of its wings.
 */
const POST = 14.4, ENG = 1.02, HIGH = 0.56;
const SAND = '#a08d63', GREEN = '#4f5c3e', BROWN = '#6d5439', BLUE = '#93aab6', WHITE = '#eceade', RED = '#b8291f', YELLOW = '#d8b03a';
const sand = 0xa69369, green = 0x546143, brown = 0x72593d, pale = 0x97aeba, OLIVE = 0x59614a;
const body = sections([
  oval(0, 0.16, -0.04, -0.34, -0.18), oval(0.5, 0.34, 0.12, -0.52, -0.16), oval(1.4, 0.48, 0.32, -0.72, -0.12, 2.2, 2.6), oval(2.8, 0.54, 0.62, -0.84, -0.08, 2.2, 3), oval(4.4, 0.62, 0.86, -0.86, -0.04, 2.2, 3), oval(7.0, 0.72, 0.86, -0.84, 0, 2.2, 3),
  oval(10, 0.6, 0.72, -0.62, 0.06), oval(12.6, 0.36, 0.56, -0.22, 0.16), oval(POST, 0.12, 0.4, 0.08, 0.24),
]);
const duct = sections([oval(4.5, 0.36, 0.38, -0.52, -0.06, 2.2), oval(5.4, 0.48, 0.46, -0.64, -0.08, 2.2), oval(8.0, 0.52, 0.48, -0.66, -0.08, 2.2), oval(10.6, 0.46, 0.44, -0.54, -0.04), oval(12.4, 0.36, 0.36, -0.4, -0.02)]);
const W = cranked([[0.8, 5.7], [3.3, 6.55], [3.36, 6.35], [6.85, 7.85], [6.95, 7.95]], [[0.8, 9.25], [6.85, 9.6], [6.95, 9.6]], 0.45);

export const SU25: Airframe = {
  key: 'su25', insignia: 'soviet', scale: 0.8, offset: V(0, 1.35, -6.6), body, post: POST, metal: [0, 1.5], girth: 1.6, flex: true, modern: true,
  wings: [{
    ...W, y: HIGH, rise: -0.045, thick: 0.1, camber: 0.008, spars: [0.24, 0.68], taut: true,
    aileron: { x0: 4.4, x1: 6.7, chord: 0.42 }, top: { x: 5.2, f: 0.46, r: 0.5 }, under: { x: 5.2, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.5, z1: 12.4, x: ENG, girth: 1.1 },
  cockpit: { z: 2.7, half: 0.5, width: 0.32, depth: 0.78 },
  canopy: {
    frame: green, frames: [2.1, 2.4, 3.2],
    keys: [oval(1.55, 0.16, 0.4, 0.22, 0.3, 2.4, 2), oval(2.15, 0.36, 0.92, 0.34, 0.46, 2.3, 2), oval(2.75, 0.4, 1.12, 0.46, 0.6, 2.1, 2), oval(3.4, 0.36, 1.1, 0.6, 0.72, 2, 2), oval(4.3, 0.2, 0.96, 0.76, 0.82, 2, 2)],
  },
  tail: {
    hingeZ: 13.7, y: 0.3, rudderY: 0.72, post: 14.0, rake: 0.22, thick: 0.12, droop: 0.08,
    stab: sharp([0.1, 12.0], [2.2, 12.75], [2.3, 12.95], [2.3, 13.69], [0.1, 13.69]), elev: sharp([0.3, 13.72], [2.3, 13.72], [2.25, 14.2], [0.3, 14.45]),
    fin: sharp([9.4, 0.7], [11.6, 1.0], [13.3, 3.1], [15.15, 3.1], [15.1, 2.94], [14.47, 2.94], [13.98, 0.7], [13.98, 0.35], [9.4, 0.4]),
    rudder: sharp([14.02, 0.74], [14.5, 2.9], [15.1, 2.9], [14.8, 0.74]),
  },
  side: { z: 7.4, y: 0.1, r: 0.0001 },
  retract: { x: 1.3, y: -1.75, z: 7.9, r: 0.4, top: -0.4, door: pale, leg: 0.08, third: { y: -1.75, z: 2.9, r: 0.32, top: -0.6 } },
  muzzles: [V(-0.2, -0.72, 0.6)],
  paint: {
    seed: 25, tape: [GREEN, BLUE],
    top: (r) => camo(r, [SAND, GREEN, BROWN], 1.7, 0.6, 2, 0.6), under: (r) => r.base({ c: BLUE, r: 0.55 }),
    flank: (r) => {
      camo(r, [SAND, GREEN, BROWN], 1.7, 0.6, 2, 0.6); belly(r, body, BLUE, 0.3);
      r.line((c) => c.rect(1.7, -0.62, 1.75, 0.95), 0.03, { c: 'rgba(20,22,18,0.6)' }); // the armoured bath
      r.text('29', 3.55, -0.12, 0.46, WHITE); panels(r, [3.5, 4.4, 11.4, 12.8], []);
    },
    metal: (r) => { r.base({ c: GREEN, r: 0.6 }); belly(r, body, BLUE, 0.3); r.rect(-1, -2, 0.12, 2, { c: '#24282a', r: 0.3 }); panels(r, [1.45], []); },
    pod: (r) => {
      camo(r, [SAND, GREEN, BROWN], 1.7, 0.6, 2, 0.6); r.rect(4, -2, 13, -0.3, { c: BLUE, r: 0.55 }); r.rect(11.7, -2, 13, 2, { c: '#75716a', r: 0.4, m: 0.6 });
      panels(r, [5.4, 7, 9, 10.6], [0.1]); r.fill((c) => { c.moveTo(4.72, 0.0); c.lineTo(5.1, -0.18); c.lineTo(5.1, 0.18); }, { c: RED });
    },
    vert: (r) => { camo(r, [GREEN, SAND, BROWN], 1.4, 0.6, 2, 0.6); r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.17 : 0.44; c.lineTo(13.3 + q * Math.cos(a), 1.85 + q * Math.sin(a)); } }, { c: RED, r: 0.5 }); r.rect(12, 2.86, 16, 3.2, { c: YELLOW, r: 0.5 }); },
    horiz: (r) => camo(r, [SAND, GREEN, BROWN], 1.3, 0.6, 2, 0.6),
  },
  low: {
    hull: [[0, 0x2b2f31], [0.5, green], [1.4, sand], [2.8, green], [4.4, brown], [7.0, sand], [10, green], [12.6, brown]], belly: pale, pod: [[4.5, green], [5.4, sand], [8.0, brown], [10.6, green], [11.8, 0x75716a]],
    wing: [green, sand, brown], under: pale, tailplane: sand, fin: green, rudder: [brown],
  },
  fit: (b) => {
    b.rod(0.022, 1.3, 'steel', 'z', -0.12, 0.02, -0.5); b.rod(0.018, 0.9, 'steel', 'z', 0.14, 0.02, -0.3);
    b.rod(0.1, 0.03, 'glass', 'z', 0, -0.18, -0.01);
    for (const x of [-0.24, -0.16]) b.rod(0.03, 0.8, 'gun', 'z', x, -0.7, 0.95);
    b.box(0.5, 0.1, 1.1, green, -0.05, -0.8, 1.9);
    b.fairing([oval(3.5, 0.1, 1.02, 0.8), oval(4.3, 0.2, 1.08, 0.76), oval(8, 0.2, 1.0, 0.7), oval(11.6, 0.08, 0.76, 0.56)], green); // armoured spine
    for (const s of [-1, 1] as const) {
      b.fairing([ring(12.35, 0.35, -0.02), ring(12.9, 0.3, -0.03)], 0x5d5a57, s * ENG); b.rod(0.28, 0.02, 'inside', 'z', s * ENG, -0.03, 12.92); b.glow(s * ENG, -0.03, 12.94, 0.2); b.flame(s * ENG, -0.03, 12.95, 1.1, 0.18);
      b.blob(0.33, 0.42, 0.02, 'inside', s * (ENG + 0.01), -0.07, 4.49);
      b.on(s);
      const tip = b.at(0, s, 6.95, 0.4, false); // the pods that open as air brakes
      b.fairing([oval(7.1, 0.05, tip.y + 0.08, tip.y - 0.02), oval(7.7, 0.16, tip.y + 0.2, tip.y - 0.16), oval(9.4, 0.17, tip.y + 0.2, tip.y - 0.16), oval(10.3, 0.05, tip.y + 0.1, tip.y - 0.02)], green, s * 7.05);
      [1.9, 2.75, 3.6, 4.5, 5.4].forEach((x, i) => {
        const p = b.at(0, s, x, 0.32, false), y = p.y - 0.42;
        b.box(0.08, 0.3, 1.0, pale, p.x, p.y - 0.1, p.z);
        if (i === 0) b.fairing([oval(p.z - 1.9, 0.02, y + 0.02, y - 0.02), oval(p.z - 0.9, 0.25, y + 0.14, y - 0.36), oval(p.z + 0.9, 0.25, y + 0.14, y - 0.36), oval(p.z + 2.0, 0.02, y + 0.02, y - 0.02)], pale, p.x);
        else if (i < 3) { b.fairing([ring(p.z - 1.0, 0.19, y), ring(p.z + 0.6, 0.2, y), ring(p.z + 1.1, 0.1, y)], OLIVE, p.x); b.rod(0.16, 0.02, 'inside', 'z', p.x, y, p.z - 1.01); } // rocket pods
        else { b.blob(0.16, 0.16, 0.75, OLIVE, p.x, y, p.z); b.box(0.42, 0.015, 0.26, OLIVE, p.x, y, p.z + 0.66); b.box(0.015, 0.42, 0.26, OLIVE, p.x, y, p.z + 0.66); }
      });
      b.on(0);
    }
  },
};
