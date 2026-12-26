import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, straight } from './parts';

/**
 * Hawker Fury I (1931): 9.1 m span, 8.2 m long. The first RAF fighter to pass
 * 200 mph: a V-12 in a pointed, polished nose, silver wings, and the black and
 * white checks of 43 Squadron.
 */
const POST = 7.25;
const SILVER = '#cdd1d2', silver = 0xcdd1d2, shade = 0xb9bec1, INK = '#1b1c1e', WHITE = '#eeece4';
const body = sections([
  oval(0.3, 0.23, 0.22, -0.24, 0), oval(1.0, 0.31, 0.34, -0.42, -0.02, 2.2, 2.3), oval(2.0, 0.34, 0.42, -0.54, -0.03, 2.2, 2.6), oval(3.1, 0.38, 0.52, -0.56, 0, 2, 3), oval(4.0, 0.36, 0.58, -0.5, 0.02, 1.9, 3), oval(5.4, 0.22, 0.42, -0.28, 0.06, 2, 2.8), oval(POST, 0.035, 0.28, 0, 0.14, 2, 2.2),
]);
const rig = { thick: 0.08, camber: 0.028, spars: [0.14, 0.66], sheet: 2048 };
const checks = (r: Parameters<Airframe['paint']['flank']>[0], u0: number, n: number, v: number, k: number): void => {
  r.rect(u0, v - k, u0 + n * k, v + k, { c: WHITE });
  for (let i = 0; i < n; i++) r.rect(u0 + i * k, i % 2 ? v - k : v, u0 + (i + 1) * k, i % 2 ? v : v + k, { c: INK });
};

export const FURY: Airframe = {
  key: 'fury', insignia: 'rafA', scale: 1.04, offset: V(0, 1.25, -2.9), body, post: POST, metal: [0.3, 2.75], girth: 1.05,
  wings: [
    { ...straight(1.52, 4.05, 4.57, 0.45, 0.4), ...rig, ribs: ribsAt(0, 4.05, 0.32), y: 1.02, le: 1.55, rise: 0.02, aileron: { x0: 2.6, x1: 4.0, chord: 0.34 }, top: { x: 3.5, f: 0.5, r: 0.58 } },
    { ...straight(1.28, 3.5, 3.96, 0.45, 0.4), ...rig, ribs: ribsAt(0, 3.5, 0.32), y: -0.5, le: 2.35, rise: 0.05, under: { x: 3.0, f: 0.5, r: 0.46 } },
  ],
  cockpit: { z: 3.95, half: 0.4, width: 0.26 },
  tail: {
    hingeZ: 6.75, y: 0.24, rudderY: 0.17,
    stab: [[0.03, 5.8, 1], [0.7, 5.88], [1.25, 6.15], [1.5, 6.5], [1.52, 6.738, 1], [0.03, 6.738, 1]],
    elev: [[0.05, 6.762, 1], [1.52, 6.762, 1], [1.42, 7.05], [1.05, 7.25], [0.4, 7.22], [0.12, 7.05, 1]],
    fin: [[6.05, 0.36, 1], [6.4, 0.75], [6.8, 1.08], [7.05, 1.18], [POST - 0.012, 1.2, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, -0.05, 1], [POST + 0.012, 1.2, 1], [POST + 0.25, 1.14], [POST + 0.52, 0.85], [POST + 0.6, 0.45], [POST + 0.48, 0.05], [POST + 0.2, -0.08]],
  },
  gear: { y: -1.32, z: 1.95, track: 0.82, r: 0.35, legs: [V(0.28, -0.5, 1.6), V(0.32, -0.52, 2.95)], leg: silver, cover: silver },
  muzzles: [V(-0.2, 0.46, 0.9), V(0.2, 0.46, 0.9)],
  prop: { radius: 1.55, z: 0.1 },
  side: { z: 5.35, y: 0.08, r: 0.27 },
  paint: {
    seed: 43, tape: ['#dde0e0', '#d6dada'],
    top: (r, w) => { r.base({ c: SILVER, r: 0.45, m: 0.2 }); if (w.y > 0) checks(r, 0.5, 13, -0.76, 0.17); }, under: (r) => r.base({ c: SILVER, r: 0.45, m: 0.2 }),
    flank: (r) => { r.base({ c: SILVER, r: 0.45, m: 0.2 }); checks(r, 4.35, 4, 0.02, 0.15); checks(r, 5.7, 7, 0.06, 0.12); r.text('K2065', 6.75, 0.0, 0.1, INK); },
    metal: (r) => { r.base({ c: '#c9ccca', r: 0.2, m: 0.85 }); r.swirls(0.07); r.screws(2.68, -0.9, 2.68, 0.9); for (const v of [-0.12, 0.24]) r.line((c) => { c.moveTo(0.35, v); c.lineTo(2.75, v); }, 0.01, { c: 'rgba(15,16,14,0.6)', h: 0.36 }); },
    vert: (r) => { r.base({ c: SILVER, r: 0.45, m: 0.2 }); ['#24365f', '#e9e4d6', '#9c3226'].forEach((c, i) => r.rect(POST + i * 0.21, -0.2, POST + 0.22 + i * 0.21, 1.3, { c, r: 0.5 })); },
    horiz: (r) => r.base({ c: SILVER, r: 0.45, m: 0.2 }),
  },
  low: {
    hull: [[0.3, 0xc3c7c8], [1.0, 0xd2d5d5], [2.0, 0xc3c7c8], [3.1, silver], [4.4, shade], [5.4, silver]],
    art: [0, 1, 2, 3].map((i) => ({ z: [5.4, POST] as [number, number], pts: [[5.75 + i * 0.3, i % 2 ? 0.06 : 0.2], [5.9 + i * 0.3, i % 2 ? 0.06 : 0.2], [5.9 + i * 0.3, i % 2 ? -0.06 : 0.07], [5.75 + i * 0.3, i % 2 ? -0.06 : 0.07]] as [number, number][], color: 0x1b1c1e })),
    wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [0x24365f, 0xe9e4d6, 0x9c3226],
  },
  fit: (b) => {
    b.turned(spinner(0.24, 0.55, 0.2), 'alu', 0, b.props[0]);
    exhausts(b, 0.95, 6, 0.2, (z) => body(z).w * 0.86, 0.2);
    b.fairing([oval(2.25, 0.22, -0.52, -0.78, -0.62, 3, 3), oval(2.4, 0.3, -0.5, -0.92, -0.66, 3, 3), oval(3.1, 0.28, -0.5, -0.88, -0.64, 3, 3), oval(3.75, 0.1, -0.5, -0.6, -0.54)], silver); // radiator bath
    b.box(0.46, 0.3, 0.02, 'inside', 0, -0.7, 2.27);
    b.fairing([oval(4.4, 0.15, 0.74, 0.48), oval(4.7, 0.14, 0.72, 0.42), oval(5.8, 0.03, 0.42, 0.32)], silver); // headrest
    for (const s of [-1, 1] as const) {
      b.rod(0.025, 0.7, 'gun', 'z', s * 0.17, 0.42, 1.4);
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      for (const f of [0.14, 0.66]) {
        b.strut(lo(2.75, f), hi(3.0, f), 0.024, silver, 2.4);
        b.strut(V(s * 0.3, 0.38, 1.9 + f * 1.1), hi(0.65, f), 0.022, silver, 2.2);
        b.wire(V(s * 0.36, -0.48, 2.35 + 1.28 * f), hi(3.0, f)); b.wire(hi(0.65, f), lo(2.75, f));
      }
      b.strut(lo(2.75, 0.14), hi(3.0, 0.66), 0.02, silver, 2.2);
      b.strut(V(s * 0.3, 0.38, 2.6), hi(0.65, 0.14), 0.018, silver, 2);
      b.wire(V(s * 1.0, 0.26, 6.6), V(0, 1.1, 7.0));
      const p = b.at(0, s, 4.4, 0.35, true);
      b.blob(0.03, 0.03, 0.07, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
    }
    b.strut(V(0, -0.12, 6.6), V(0, -0.42, 6.95), 0.028, 'steel', 1.4);
  },
};
