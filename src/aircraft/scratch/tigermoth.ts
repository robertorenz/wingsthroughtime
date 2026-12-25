import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * De Havilland DH.82A Tiger Moth (1932): 8.9 m span, 7.3 m long. Two open seats
 * behind an upside-down engine, a petrol tank in the middle of the upper wing,
 * and wings swept back a little so that the front seat is easy to leave.
 */
const POST = 6.62, BAY = 3.1, SWEEP = 0.15;
const RED = '#a92f28', SILVER = '#cfd2d0', CREAM = '#f0e9d8';
const red = 0xab322b, deep = 0x962a24, silver = 0xcfd2d0, shade = 0xbcc0be, cream = 0xf0e9d8;
const body = sections([
  { z: 0, w: 0.2, top: 0.16, mid: -0.04, bot: -0.28, kt: 2.2, kb: 2.2 },
  { z: 0.45, w: 0.26, top: 0.2, mid: -0.06, bot: -0.46, kt: 2.4, kb: 2.6 },
  { z: 1.35, w: 0.3, top: 0.27, mid: -0.05, bot: -0.52, kt: 2.3, kb: 3 },
  { z: 2.1, w: 0.33, top: 0.38, mid: -0.02, bot: -0.52, kt: 2.1, kb: 4 },
  { z: 3.1, w: 0.34, top: 0.44, mid: 0, bot: -0.5, kt: 2.1, kb: 4.4 },
  { z: 3.95, w: 0.3, top: 0.42, mid: 0.02, bot: -0.42, kt: 2, kb: 4.4 },
  { z: 5.3, w: 0.17, top: 0.33, mid: 0.07, bot: -0.2, kt: 2, kb: 4 },
  { z: POST, w: 0.035, top: 0.26, mid: 0.12, bot: 0.0, kt: 2, kb: 3 },
]);
const wing = (() => {
  const w = straight(1.32, 3.95, 4.47, 0.42, 0.36);
  return { ...w, lead: (x: number) => w.lead(x) + x * SWEEP, trail: (x: number) => w.trail(x) + x * SWEEP, ribs: ribsAt(0, 3.95, 0.33), thick: 0.085, camber: 0.03, spars: [0.14, 0.62], sheet: 2048 };
})();

export const TIGERMOTH: Airframe = {
  key: 'tigermoth', insignia: 'rafA', scale: 1.06, offset: V(0, 1.24, -2.7), body, post: POST, metal: [0, 1.36], girth: 0.95,
  crew: [{ z: 2.5, half: 0.36, width: 0.24, depth: 0.72 }],
  wings: [
    { ...wing, y: 1.24, le: 0.92, rise: 0.045 },
    { ...wing, y: -0.44, le: 1.42, rise: 0.07, aileron: { x0: 2.1, x1: 3.9, chord: 0.3 } },
  ],
  cockpit: { z: 3.5, half: 0.36, width: 0.24, depth: 0.72 },
  tail: {
    hingeZ: 6.22, y: 0.27, rudderY: 0.2,
    stab: [[0.03, 5.45, 1], [0.8, 5.55], [1.3, 5.8], [1.46, 6.0], [1.48, 6.208, 1], [0.03, 6.208, 1]],
    elev: [[0.05, 6.232, 1], [1.48, 6.232, 1], [1.44, 6.5], [1.1, 6.72], [0.5, 6.78], [0.12, 6.6, 1]],
    fin: [[5.6, 0.3, 1], [5.95, 0.52], [6.25, 0.88], [6.45, 1.03], [POST - 0.01, 1.06, 1], [POST - 0.01, 0.08, 1]],
    rudder: [[POST + 0.01, -0.1, 1], [POST + 0.01, 1.06, 1], [POST + 0.2, 1.16], [POST + 0.48, 1.04], [POST + 0.68, 0.66], [POST + 0.64, 0.22], [POST + 0.4, -0.08]],
  },
  gear: { y: -1.32, z: 1.22, track: 0.78, r: 0.27, legs: [V(0.27, -0.46, 1.0), V(0.29, -0.48, 1.95)], leg: silver, cover: silver },
  muzzles: [V(-1.6, -0.3, 1.5), V(1.6, -0.3, 1.5)],
  prop: { radius: 0.97, z: -0.13 },
  paint: {
    seed: 82, tape: [SILVER, SILVER],
    top: (r) => r.base({ c: SILVER, r: 0.5, m: 0.12 }), under: (r) => r.base({ c: SILVER, r: 0.5, m: 0.12 }),
    flank: (r) => {
      r.base({ c: RED, r: 0.42 });
      r.fill((c) => { for (const [z, v] of [[1.3, -0.06], [4, 0.0], [6.6, 0.06], [6.6, 0.12], [4, 0.09], [1.3, 0.04]]) c.lineTo(z, v); }, { c: CREAM, r: 0.42 });
      r.text('G-AWTT', 4.75, -0.12, 0.27, CREAM);
      r.text('TIGER MOTH', 1.9, -0.2, 0.12, CREAM);
      for (const z of [2.12, 2.88, 3.14, 3.88]) r.line((c) => { c.moveTo(z, 0.18); c.lineTo(z, 0.6); }, 0.012, { c: '#4b1512', a: 0.7 }); // the let-down doors
    },
    metal: (r) => {
      r.base({ c: RED, r: 0.38 });
      r.fill((c) => { for (const [z, v] of [[0.1, -0.02], [1.5, -0.06], [1.5, 0.04], [0.1, 0.04]]) c.lineTo(z, v); }, { c: CREAM, r: 0.42 });
      for (let i = 0; i < 5; i++) r.fill((c) => c.ellipse(0.62 + i * 0.13, -0.3, 0.02, 0.09, 0.2, 0, 7), { c: '#2b1210', h: 0.3 }); // cooling slots
      r.screws(1.32, -0.8, 1.32, 0.8);
    },
    vert: (r) => { r.base({ c: RED, r: 0.42 }); r.rect(5, 0.62, 8, 0.7, { c: CREAM }); r.rect(5, 0.74, 8, 0.77, { c: CREAM }); },
    horiz: (r) => r.base({ c: SILVER, r: 0.5, m: 0.12 }),
  },
  low: {
    hull: [[0, red], [0.45, deep], [1.35, red], [2.1, deep], [3.1, red], [3.95, deep], [5.3, red]],
    art: [{ z: [3.95, 5.3], pts: [[3.97, 0.02], [5.28, 0.06], [5.28, 0.13], [3.97, 0.11]], color: cream }],
    wing: [silver, shade], under: shade, tailplane: silver, fin: red, rudder: [deep],
  },
  fit: (b) => {
    b.rod(0.1, 0.16, 'steel', 'z', 0, 0, -0.06);
    b.blob(0.075, 0.075, 0.07, 'steel', 0, 0, -0.2);
    b.blob(0.09, 0.12, 0.02, 'inside', 0.09, -0.16, -0.01); // air intake beside the propeller
    b.rod(0.03, 2.1, 0x4a3c32, 'z', -0.36, -0.42, 1.75); // exhaust pipe along the port side
    b.strut(V(-0.25, -0.36, 0.6), V(-0.36, -0.42, 0.75), 0.03, 0x4a3c32);
    b.flame(-0.36, -0.42, 2.82, 0.3, 0.04);
    b.fairing([ // petrol tank between the upper wings
      { z: 0.86, w: 0.42, top: 1.32, mid: 1.24, bot: 1.17, kt: 5, kb: 5 }, { z: 1.12, w: 0.46, top: 1.44, mid: 1.24, bot: 1.13, kt: 5, kb: 5 }, { z: 1.7, w: 0.46, top: 1.41, mid: 1.23, bot: 1.13, kt: 5, kb: 5 }, { z: 2.18, w: 0.42, top: 1.27, mid: 1.22, bot: 1.18, kt: 5, kb: 5 },
    ], silver);
    b.rod(0.035, 0.1, 'brass', 'y', 0, 1.46, 1.3);
    b.strut(V(0, -0.04, 6.0), V(0, -0.26, 6.75), 0.025, 'steel', 1.6); // tailskid
    for (const s of [-1, 1] as const) {
      for (const f of [0.14, 0.62]) {
        const cab = b.at(0, s, 0.42, f, false);
        b.strut(V(s * 0.27, 0.24, 1.3 + f * 0.75), cab, 0.018, silver, 2.4);
        b.strut(b.at(1, s, BAY, f, true), b.at(0, s, BAY, f, false), 0.02, silver, 2.6);
        b.wire(V(s * 0.31, -0.44, 1.42 + 1.32 * f), b.at(0, s, BAY, f, false));
        b.wire(cab, b.at(1, s, BAY, f, true));
      }
      b.wire(b.at(1, s, BAY, 0.14, true), b.at(0, s, BAY, 0.62, false));
      b.wire(b.at(1, s, BAY, 0.62, true), b.at(0, s, BAY, 0.14, false));
      b.strut(V(s * 0.08, 0.02, 5.75), V(s * 0.95, 0.25, 5.8), 0.014, silver, 2);
      const slat = [0.3, 2.5].map((x) => x + 1.2);
      b.strut(b.at(0, s, slat[0], 0.01, true), b.at(0, s, slat[1], 0.01, true), 0.03, shade, 1.6); // slots that open by themselves near the stall
    }
  },
};
