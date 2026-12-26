import { belly, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, pane, seams, sharp } from './parts';

/**
 * Tupolev Tu-22M3 (1983, from the Tu-22M of 1969): 34.28 m span with the wings spread, 42.46 m long.
 * The Backfire: intakes raked like a fighter's, two of the biggest afterburners made,
 * a cannon in the tail, and one enormous missile half buried in the belly.
 */
const POST = 36.6, IN = 1.72, HINGE = 5.5, TIP = 17.0;
const PALE = '#c3cdd1', WHITE = '#eceeec', DARK = '#8e9a9f', RED = '#b22a20', INK = '#2c3236', line = 'rgba(40,50,60,0.4)';
const pale = 0xc3cdd1, shade = 0xaeb9be, white = 0xeceeec, WINDOW = 0x141a20;
const body = sections([
  oval(0, 0.05, -0.5, -0.62), oval(1.6, 0.52, 0.02, -1.0, -0.5), oval(4.0, 0.9, 0.8, -1.2, -0.24), oval(6.6, 1.05, 1.34, -1.24, 0), oval(9.6, 1.1, 1.42, -1.22, 0.05), oval(15, 1.3, 1.46, -1.16, 0.08), oval(24, 1.6, 1.44, -1.08, 0.12), oval(31, 1.5, 1.3, -0.9, 0.16), oval(35, 1.0, 1.1, -0.5, 0.26), oval(POST, 0.62, 0.96, -0.12, 0.4),
]);
const duct = sections([oval(12.6, 0.72, 0.98, -1.16, -0.06, 7), oval(14.4, 0.82, 1.06, -1.24, -0.06, 6), oval(20, 0.9, 1.06, -1.2, -0.04, 4), oval(28, 0.94, 0.98, -1.06, 0, 3), oval(35.4, 0.92, 0.9, -0.94, 0)]);
const W = cranked([[1.6, 13.8], [HINGE, 20.6], [6.2, 21.3], [16.7, 24.6], [TIP, 25.0], [17.14, 25.6]], [[1.6, 29.4], [5.4, 28.6], [6.2, 26.6], [16.7, 27.0], [17.14, 27.0]], 0.9);

export const TU22M: Airframe = {
  key: 'tu22m', insignia: 'soviet', scale: 0.36, offset: V(0, 1.0, -7.6), body, post: POST, metal: [0, 2.3], girth: 2.8, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: -0.42, rise: 0.0, thick: 0.065, camber: 0.006, spars: [0.2, 0.72], taut: true, aileron: { x0: 11.0, x1: 16.2, chord: 0.6 },
    top: { x: 9.6, f: 0.5, r: 1.1 }, under: { x: 9.6, f: 0.5, r: 1.1 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 12.6, z1: 35.4, x: IN, girth: 2.7 },
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 34.2, y: -0.1, rudderY: 2.0, post: 35.2, rake: 0.5, thick: 0.28,
    elev: sharp([2.4, 31.0], [5.5, 34.9], [5.65, 36.2], [5.35, 36.5], [2.4, 35.2]),
    fin: sharp([19.6, 1.3], [26.6, 2.3], [32.6, 7.6], [37.4, 7.6], [35.1, 1.95], [35.0, 0.9], [19.6, 0.9]),
    rudder: sharp([35.2, 2.05], [37.21, 7.0], [38.6, 7.0], [37.1, 2.05]),
  },
  rudderMark: { z: 33.6, y: 5.0, r: 0.95 },
  retract: { x: 2.4, y: -3.4, z: 23.2, r: 0.55, top: -0.9, door: white, leg: 0.17, third: { y: -3.45, z: 6.6, r: 0.42, top: -1.0 }, more: [{ x: 2.4, y: -3.4, z: 24.5, r: 0.55, top: -0.9 }] },
  muzzles: [V(-1.0, -0.6, 6), V(1.0, -0.6, 6)],
  paint: {
    seed: 1969, tape: [PALE, WHITE],
    top: (r, w) => {
      r.base({ c: PALE, r: 0.44 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.12, 0.7]) r.line((c) => { c.moveTo(6.5, at(6.5, f)); c.lineTo(16.4, at(16.4, f)); }, 0.07, { c: line });
      for (const x of [6.4, 9.6, 12.8]) r.line((c) => { c.moveTo(x, at(x, 0)); c.lineTo(x, at(x, 1)); }, 0.07, { c: line });
    },
    under: (r) => r.base({ c: WHITE, r: 0.44 }),
    flank: (r) => {
      r.base({ c: PALE, r: 0.42 }); belly(r, body, WHITE, 0.6); seams(r, [4.4, 8.2, 11.6], [0.3]);
      r.text('57', 8.9, 0.2, 0.92, RED);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.4 }); r.rect(2.0, -3, 2.1, 3, { c: INK }); },
    pod: (r) => { r.base({ c: PALE, r: 0.42 }); belly(r, duct, WHITE, 0.5); r.rect(12, -4, 12.9, 4, { c: DARK, r: 0.5 }); seams(r, [15.4, 18.6, 22, 26, 30, 33.2], [0.1]); r.rect(33.6, -4, 36, 4, { c: '#77736c', r: 0.42, m: 0.6 }); },
    vert: (r) => { r.base({ c: PALE, r: 0.42 }); r.fill((c) => { c.moveTo(31, 6.95); c.lineTo(40, 6.95); c.lineTo(40, 8); c.lineTo(31, 8); }, { c: DARK, r: 0.5 }); seams(r, [], [2.4]); },
    horiz: (r) => { r.base({ c: PALE, r: 0.42 }); },
  },
  low: {
    hull: [[0, white], [2.3, pale], [4.0, shade], [6.6, pale], [9.6, shade], [15, pale], [24, shade], [31, pale]], belly: white,
    pod: [[12.6, 0x8e9a9f], [14.4, pale], [20, shade], [28, pale], [33.4, 0x77736c]], wing: [pale, shade], under: white, tailplane: pale, fin: pale, rudder: [shade],
  },
  fit: (b) => {
    b.facets([...pane(body, 4.7, 5.8, 0.05, 0.46), ...pane(body, 4.8, 5.9, 0.52, 0.9), ...pane(body, 6.3, 7.2, 0.62, 0.92), ...pane(body, 7.6, 8.3, 0.66, 0.94)], WINDOW);
    b.rod(0.05, 1.4, 'steel', 'z', 0, -0.56, -0.6, 0.03);
    b.fairing([oval(35.8, 0.56, 1.1, -0.1, 0.46), oval(37.0, 0.52, 1.0, 0.0, 0.46), oval(37.8, 0.3, 0.8, 0.16, 0.46)], shade); b.rod(0.09, 1.3, 'gun', 'z', 0, 0.42, 38.2); b.blob(0.26, 0.22, 0.5, white, 0, 1.3, 36.6); // tail gun and its radar
    const M = (z: number, r: number) => oval(z, r, -1.55 + r, -1.55 - r); // eleven metres of missile
    b.fairing([M(14.6, 0.04), M(16.2, 0.34), M(18.4, 0.46), M(24.4, 0.46), M(26.0, 0.34)], white); b.box(2.6, 0.06, 2.0, white, 0, -1.55, 22.6); b.box(0.06, 1.2, 1.2, white, 0, -1.7, 25.2); b.rod(0.3, 0.1, 'inside', 'z', 0, -1.55, 26.05);
    for (const s of [-1, 1] as const) {
      const x = s * (IN + 0.06);
      b.facets([[V(1.12, 0.94, 11.2), V(2.46, 0.92, 12.5), V(2.46, -1.12, 12.6), V(1.12, -1.12, 12.6)]], 'inside', 0.0001 * s);
      b.box(1.3, 0.05, 1.3, pale, x, 0.98, 12.1, 0.0); b.box(0.06, 2.1, 1.8, shade, s * 1.08, -0.08, 11.9);
      nozzle(b, s * 1.55, 0, 35.3, 2.2, 0.94, 0.78, 5.4);
      b.on(s);
      b.box(0.05, 0.5, 2.4, pale, s * 5.6, -0.2, 21.6); // fence at the hinge
      const t = b.at(0, s, 16.6, 0.12, true); b.blob(0.13, 0.09, 0.26, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
