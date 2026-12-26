import { belly, camo, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp } from './parts';

/**
 * English Electric Canberra B.2 (1951): 19.51 m span, 19.96 m long. Wings as broad as
 * they are short for the thinnest air anyone had bombed from, an Avon in each, and
 * a goldfish bowl for the pilot. The black and yellow bands are those of Suez, 1956.
 */
const POST = 17.3, ENG = 2.95, Y = 0.02, RISE = 0.035, TIP = 9.755;
const GREY = '#6d7780', GREEN = '#4c5a45', SILVER = '#bcc3c7', YELLOW = '#d9ae35', BLACK = '#1f2022', WHITE = '#e9e7de';
const grey = 0x76818a, green = 0x57664f, silver = 0xbcc3c7, yellow = 0xd9ae35, black = 0x26272a, GLASS = 0x9fbcc8;
const body = sections([
  oval(0, 0.18, 0.0, -0.36), oval(0.4, 0.46, 0.3, -0.64, -0.16), oval(1.4, 0.78, 0.66, -0.86, -0.08), oval(3.0, 0.94, 0.92, -0.96), oval(5.0, 0.98, 0.98, -0.98), oval(11.4, 0.98, 0.98, -0.94), oval(14.4, 0.7, 0.88, -0.5, 0.18), oval(POST, 0.26, 0.7, 0.16, 0.43),
]);
const W = cranked([[0, 5.9], [ENG, 6.0], [9.4, 7.7], [TIP, 8.2]], [[0, 11.75], [ENG, 11.7], [9.4, 9.95], [TIP, 9.8]], 0.7);
const jet = sections([ring(5.0, 0.48, 0.06), ring(5.6, 0.62, 0.06), ring(8.0, 0.68, 0.06), ring(10.6, 0.62, 0.06), ring(12.3, 0.42, 0.06)]);
const bars = (r: Parameters<typeof seams>[0], u: number, w: number): void => { for (let i = 0; i < 5; i++) r.rect(u + i * w, -30, u + (i + 1) * w, 30, { c: i % 2 ? BLACK : YELLOW, r: 0.55 }); };

export const CANBERRA: Airframe = {
  key: 'canberra', insignia: 'rafB', scale: 0.64, offset: V(0, 1.12, -5.8), body, post: POST, metal: [0, 1.3], girth: 2.0, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.24, 0.7], taut: true,
    aileron: { x0: 6.0, x1: 9.1, chord: 0.5 }, top: { x: 7.2, f: 0.46, r: 0.7 }, under: { x: 7.2, f: 0.46, r: 0.6 }, sheet: 2048,
  }],
  pod: { at: jet, z0: 5.0, z1: 12.3, x: ENG, girth: 1.2 },
  cockpit: { z: 3.15, half: 0.55, width: 0.42, depth: 0.85 },
  canopy: {
    frame: grey, blown: true, clear: true, frames: [2.55],
    keys: [oval(2.1, 0.22, 0.84, 0.66, 0.74, 2.6, 2), oval(2.55, 0.46, 1.32, 0.7, 0.86, 2.3, 2), oval(3.15, 0.56, 1.52, 0.74, 0.94, 2.1, 2), oval(3.8, 0.5, 1.42, 0.78, 0.94, 2, 2), oval(4.5, 0.2, 1.08, 0.88, 0.96, 2, 2)],
  },
  tail: {
    hingeZ: 17.0, y: 0.72, rudderY: 0.75, post: 17.35, droop: -0.17, thick: 0.16,
    stab: sharp([0.05, 15.1], [4.0, 15.9], [4.15, 16.98], [0.05, 16.98]),
    elev: sharp([0.2, 17.02], [4.15, 17.02], [4.1, 17.5], [0.4, 18.2]),
    fin: sharp([13.8, 0.7], [15.2, 1.4], [16.1, 3.4], [16.5, 3.62], [17.33, 3.62], [17.33, 0.4], [13.8, 0.4]),
    rudder: sharp([17.37, 0.7], [17.37, 3.62], [18.0, 3.52], [18.7, 0.8]),
  },
  side: { z: 12.3, y: 0.12, r: 0.52, kind: 'rafA' },
  retract: { x: 2.2, y: -2.1, z: 9.0, r: 0.5, top: -0.3, door: silver, leg: 0.1, third: { y: -2.2, z: 2.6, r: 0.32, top: -0.7 } },
  muzzles: [V(-0.5, -0.95, 6), V(0.5, -0.95, 6)],
  paint: {
    seed: 1951, tape: [GREY, SILVER],
    top: (r) => { camo(r, [GREY, GREEN], 2.6, 0.8, 1); bars(r, 4.5, 0.32); }, under: (r) => { r.base({ c: SILVER, r: 0.4, m: 0.4 }); bars(r, 4.5, 0.32); },
    flank: (r) => {
      camo(r, [GREY, GREEN], 2.6, 0.8, 1); belly(r, body, SILVER, 0.7); seams(r, [4.7, 6.8, 9.4, 11.4, 14.4], [0.2]);
      bars(r, 13.15, 0.32); r.text('WH 853', 10.6, 0.06, 0.5, BLACK);
    },
    metal: (r) => { camo(r, [GREY, GREEN], 2.6, 0.8, 1); belly(r, body, SILVER, 0.7); r.rect(-1, -2, 0.36, 2, { c: '#8fb0bd', r: 0.12, m: 0.2 }); r.rect(0.36, -2, 0.44, 2, { c: '#3b4143' }); },
    pod: (r) => { camo(r, [GREY, GREEN], 2.6, 0.8, 1); belly(r, jet, SILVER, 0.6); seams(r, [6.2, 10.8], []); r.rect(11.7, -3, 13, 3, { c: '#6f6b65', r: 0.4, m: 0.6 }); },
    vert: (r) => { camo(r, [GREY, GREEN], 2.0, 0.6, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(15.75 + i * 0.36, 1.25, 16.11 + i * 0.36, 2.0, { c })); r.text('101', 16.5, 2.6, 0.5, WHITE); },
    horiz: (r) => camo(r, [GREY, GREEN], 2.0, 0.6, 1),
  },
  low: {
    hull: [[0, 0x8fb0bd], [0.4, grey], [1.4, green], [3.0, grey], [5.0, green], [8.2, grey], [11.4, green], [13.15, yellow], [13.8, black], [14.4, grey]], belly: silver,
    pod: [[5.0, grey], [5.6, green], [8.0, grey], [10.6, 0x6f6b65]],
    wing: [grey, green], under: silver, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    b.facets([...pane(body, 0.75, 1.3, 0.9, 1.5), ...pane(body, 4.7, 5.1, 1.1, 1.35)], GLASS);
    b.rod(0.03, 1.0, 'steel', 'z', 0, -0.3, -0.4);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, y = 0.06;
      b.rod(0.47, 0.03, 'inside', 'z', x, y, 5.02); b.blob(0.2, 0.2, 0.62, silver, x, y, 4.98);
      b.rod(0.36, 0.5, 0x5d5a57, 'z', x, y, 12.45, 0.41); b.rod(0.31, 0.02, 'inside', 'z', x, y, 12.71); b.glow(x, y, 12.73, 0.24); b.flame(x, y, 12.75, 1.6, 0.2);
      b.on(s);
      const T = (z: number, r: number) => ring(z, r, Y + TIP * RISE - 0.16); // tip tanks
      b.fairing([T(5.6, 0.04), T(6.4, 0.26), T(8.0, 0.36), T(9.6, 0.32), T(11.2, 0.06)], silver, s * (TIP - 0.32));
      const p = b.at(0, s, 9.5, 0.1, true); b.blob(0.09, 0.07, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
