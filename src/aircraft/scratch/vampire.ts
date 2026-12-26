import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval } from './parts';

/**
 * De Havilland Vampire FB.5 (1946): 11.6 m span, 9.4 m long. An egg of plywood
 * and balsa with a jet in it, hung between two slim booms, so that the hot gas
 * has the shortest possible way out.
 */
const POST = 5.75, BOOM = 1.78, TAIL = 8.75, Y = -0.02;
const SILVER = '#c3c9cb', INK = '#1d2024', RED = '#a8322a', NAVY = '#24365f', WHITE = '#eceae1';
const silver = 0xc6cccf, shade = 0xb1b8bb, red = 0xa8322a;
const body = sections([
  oval(0, 0.05, -0.06, -0.16), oval(0.25, 0.27, 0.16, -0.38, -0.1), oval(1.0, 0.52, 0.42, -0.6, -0.06), oval(2.2, 0.66, 0.68, -0.68, 0), oval(3.4, 0.68, 0.76, -0.68, 0), oval(4.6, 0.58, 0.66, -0.58, 0.02), oval(POST, 0.36, 0.4, -0.34, 0.03),
]);
const boom = sections([oval(3.6, 0.05, 0.1, -0.04), oval(4.2, 0.15, 0.2, -0.13, 0.03), oval(5.6, 0.17, 0.22, -0.14, 0.04), oval(7.6, 0.12, 0.21, -0.06, 0.08), oval(TAIL, 0.05, 0.18, 0.04, 0.11)]);
const W = cranked([[0.4, 2.3], [1.0, 2.35], [1.45, 2.7], [5.2, 3.6], [5.65, 3.85], [5.79, 4.2]], [[0.4, 5.3], [1.78, 5.25], [5.2, 4.85], [5.79, 4.65]], 0.4);

export const VAMPIRE: Airframe = {
  key: 'vampire', insignia: 'rafA', scale: 0.98, offset: V(0, 1.25, -3.8), body, post: POST, metal: [0, 0.8], girth: 1.35, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: 0.035, thick: 0.12, camber: 0.01, spars: [0.26, 0.7], taut: true,
    aileron: { x0: 3.5, x1: 5.1, chord: 0.34 }, top: { x: 3.9, f: 0.48, r: 0.52 }, under: { x: 3.9, f: 0.48, r: 0.52 }, sheet: 2048,
  }],
  pod: { at: boom, z0: 3.6, z1: TAIL, x: BOOM, girth: 0.6 },
  cockpit: { z: 1.6, half: 0.46, width: 0.32, depth: 0.8 },
  canopy: {
    frame: silver, frames: [1.12, 1.32], blown: true,
    keys: [oval(0.7, 0.18, 0.36, 0.2, 0.26, 2.8, 2), oval(1.14, 0.35, 0.86, 0.28, 0.4, 2.5, 2), oval(1.7, 0.41, 1.08, 0.36, 0.52, 2.1, 2), oval(2.4, 0.35, 1.0, 0.5, 0.62, 2, 2), oval(3.1, 0.14, 0.82, 0.64, 0.7, 2, 2)],
  },
  tail: {
    hingeZ: 8.45, y: 0.5, rudderY: 0.1, post: 8.75, twin: BOOM, thick: 0.09,
    stab: [[0, 7.72, 1], [BOOM - 0.03, 7.72, 1], [BOOM - 0.03, 8.438, 1], [0, 8.438, 1]],
    elev: [[0, 8.462, 1], [BOOM - 0.1, 8.462, 1], [BOOM - 0.1, 8.84, 1], [0, 8.84, 1]],
    fin: [[7.5, 0.14, 1], [7.9, 0.6], [8.3, 1.1], [8.55, 1.2], [8.738, 1.2, 1], [8.738, 0.0, 1]],
    keel: [[7.9, 0.08, 1], [8.738, 0.06, 1], [8.738, -0.32, 1], [8.3, -0.24]],
    rudder: [[8.762, -0.32, 1], [8.762, 1.2, 1], [9.05, 1.12], [9.3, 0.75], [9.36, 0.3], [9.25, -0.1], [9.0, -0.3]],
  },
  side: { z: 4.4, y: 0.06, r: 0.0001 },
  retract: { x: 1.62, y: -1.28, z: 3.9, r: 0.32, top: -0.1, door: silver, leg: 0.05, third: { y: -1.32, z: 0.75, r: 0.24, top: -0.4 } },
  muzzles: [V(-0.22, -0.55, 0.5), V(0.22, -0.55, 0.5)],
  paint: {
    seed: 501, tape: [SILVER, SILVER],
    top: (r) => r.base({ c: SILVER, r: 0.42, m: 0.3 }),
    under: (r) => r.base({ c: SILVER, r: 0.42, m: 0.3 }),
    flank: (r) => {
      r.base({ c: SILVER, r: 0.42, m: 0.3 });
      panels(r, [2.45, 3.6, 4.7], [0.05]);
      r.fill((c) => { c.moveTo(0.7, 0.3); c.lineTo(1.25, 0.44); c.lineTo(1.25, 2); c.lineTo(0.7, 2); }, { c: '#2b2f33', r: 0.85 });
      r.fill((c) => { c.moveTo(0.8, -0.02); c.lineTo(2.3, -0.04); c.lineTo(2.3, -0.16); c.lineTo(0.8, -0.1); }, { c: RED, r: 0.42 }); // squadron flash
      r.fill((c) => { c.moveTo(2.3, -0.04); c.lineTo(2.55, -0.1); c.lineTo(2.3, -0.16); }, { c: RED, r: 0.42 });
      r.rect(5.45, -2, 6, 2, { c: '#7c7770', r: 0.4, m: 0.6 });
    },
    metal: (r) => { r.base({ c: SILVER, r: 0.42, m: 0.3 }); r.fill((c) => { c.moveTo(0.28, 0.12); c.lineTo(0.9, 0.36); c.lineTo(0.9, 2); c.lineTo(0.28, 2); }, { c: '#2b2f33', r: 0.85 }); r.rect(-0.1, -1, 0.16, 1, { c: RED, r: 0.42 }); },
    pod: (r) => {
      r.base({ c: SILVER, r: 0.42, m: 0.3 }); panels(r, [5.6, 7.2], []);
      r.text('WA', 5.72, -0.09, 0.2, INK); r.text('235', 6.85, -0.09, 0.2, INK);
      [NAVY, WHITE, RED].forEach((c, i) => r.fill((k) => k.arc(6.5, 0.0, 0.13 - i * 0.042, 0, 7), { c }));
    },
    vert: (r) => { r.base({ c: SILVER, r: 0.42, m: 0.3 }); [RED, WHITE, NAVY].forEach((c, i) => r.rect(8.05 + i * 0.13, 0.62, 8.18 + i * 0.13, 0.9, { c })); r.rect(7, 1.08, 10, 2, { c: RED, r: 0.42 }); },
    horiz: (r) => r.base({ c: SILVER, r: 0.42, m: 0.3 }),
  },
  low: {
    hull: [[0, red], [0.25, silver], [1.0, shade], [2.2, silver], [3.4, shade], [4.6, silver]], belly: shade, pod: [[3.6, silver], [4.2, shade], [5.6, silver], [7.6, shade]],
    wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [red],
  },
  fit: (b) => {
    b.rod(0.33, 0.55, 0x5d5a57, 'z', 0, 0.03, POST + 0.12, 0.36);
    b.rod(0.29, 0.02, 'inside', 'z', 0, 0.03, POST + 0.4); b.glow(0, 0.03, POST + 0.415, 0.22); b.flame(0, 0.03, POST + 0.42, 1.0, 0.18);
    for (const x of [-0.24, 0.24]) for (const d of [0, 0.12]) b.rod(0.024, 0.5, 'gun', 'z', x + Math.sign(x) * d, -0.5 + d * 0.5, 0.75);
    for (const s of [-1, 1] as const) {
      b.on(s);
      b.fairing([oval(2.18, 0.34, 0.16, -0.18, 0, 4), oval(2.5, 0.38, 0.22, -0.24, 0, 3.4), oval(3.6, 0.3, 0.2, -0.22, 0, 3), oval(4.6, 0.05, 0.05, -0.05)], silver, s * 0.86); // intake in the wing root
      b.box(0.54, 0.24, 0.02, 'inside', s * 0.88, -0.01, 2.17);
      const p = b.at(0, s, 2.55, 0.4, false); // drop tank
      b.box(0.06, 0.16, 0.8, silver, p.x, p.y - 0.04, p.z);
      b.fairing([oval(p.z - 1.3, 0.02, p.y - 0.28, p.y - 0.32), oval(p.z - 0.6, 0.2, p.y - 0.1, p.y - 0.5), oval(p.z + 0.4, 0.2, p.y - 0.1, p.y - 0.5), oval(p.z + 1.3, 0.02, p.y - 0.28, p.y - 0.32)], silver, p.x);
      const t = b.at(0, s, 5.6, 0.25, true); b.blob(0.05, 0.04, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
