import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, oval, pane, seams } from './parts';

/**
 * Northrop YB-49 (1947): 52.4 m span, 16.2 m long. No body and no tail: a
 * bare metal wing with eight jets inside it, and four small fins to do what
 * the propeller housings of its piston-engined sister had done.
 */
const POST = 14.2, TIP = 26.2, RISE = 0.02;
const METAL = { c: '#c0c6ca', r: 0.3, m: 0.75 }, metal = 0xbcc3c7, shade = 0xaab2b7, WINDOW = 0x2b363c;
const body = sections([oval(0.6, 0.1, 0.1, -0.1), oval(1.6, 1.0, 0.9, -0.8), oval(4, 1.5, 1.32, -1.1), oval(8, 1.4, 1.26, -1.05), oval(12, 0.75, 0.75, -0.55), oval(POST, 0.12, 0.16, -0.1)]);
const W = cranked([[0, 0.55], [25.6, 13.3], [TIP, 14.2]], [[0, 12.4], [3.2, 11.9], [25.6, 16.2], [TIP, 16.1]], 1.5);
const te = (x: number): number => 0.55 + W.trail(x), le = (x: number): number => 0.55 + W.lead(x);

export const YB49: Airframe = {
  key: 'yb49', insignia: 'star47', scale: 0.33, offset: V(0, 0.95, -2.7), body, post: POST, metal: [0.6, 1.6], girth: 2.9, flex: true, sealed: true, modern: true,
  wings: [{ ...W, y: 0, rise: RISE, thick: 0.17, camber: 0.004, spars: [0.2, 0.7], taut: true, split: true, aileron: { x0: 12, x1: 24, chord: 1.1 }, top: { x: 17.6, f: 0.45, r: 1.25 }, under: { x: 17.6, f: 0.45, r: 1.25 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  retract: { x: 4.3, y: -3.0, z: 7.2, r: 0.7, top: -0.7, door: metal, leg: 0.16, third: { y: -3.05, z: 2.4, r: 0.6, top: -0.6 } },
  muzzles: [V(-1.4, 0, 1), V(1.4, 0, 1)],
  paint: {
    seed: 49, tape: ['#c0c6ca', '#c0c6ca'],
    top: (r, w, side) => {
      r.base(METAL); seams(r, [3, 6.2, 9.6, 13, 20, 23], []);
      r.line((c) => { for (const x of [0, 12, 25]) c.lineTo(x, -(w.lead(x) + (w.trail(x) - w.lead(x)) * 0.84)); }, 0.08, { c: 'rgba(20,24,28,0.5)' });
      if (side > 0) r.text('USAF', 16.6, -11.6, 1.7, '#22262a');
    },
    under: (r, _w, side) => { r.base({ c: '#b2b9bd', r: 0.34, m: 0.7 }); if (side < 0) r.text('USAF', 16.6, -11.6, 1.7, '#22262a'); },
    flank: (r) => { r.base(METAL); seams(r, [3.4, 6, 9], []); }, metal: (r) => r.base(METAL), vert: coat('#c0c6ca'), horiz: coat('#c0c6ca'),
  },
  low: { hull: [[0.6, metal], [1.6, shade], [4, metal], [8, shade], [12, metal]], wing: [metal, shade], under: 0x9fa8ad, tailplane: metal, fin: metal, rudder: [metal] },
  fit: (b) => {
    // ---- the pilot's bubble, left of the middle
    const hood = [oval(2.0, 0.1, 1.05, 0.9), oval(2.6, 0.5, 1.62, 0.8, 1.0), oval(3.6, 0.56, 1.82, 0.8, 1.0), oval(5.6, 0.12, 1.36, 1.0)];
    b.fairing(hood, metal, -0.72);
    b.facets([...pane(sections(hood), 2.2, 2.95, 0.05, 1.1), ...pane(sections(hood), 3.0, 3.8, 0.05, 1.1), ...pane(sections(hood), 3.85, 4.5, 0.05, 1.0)], WINDOW, -0.72);
    b.facets([...pane(body, 1.05, 1.6, 0.5, 1.35)], WINDOW);
    for (const x of [-8.7, -4.0, 4.0, 8.7]) { const z = te(Math.abs(x)); b.facets([[V(0.09, 0.15, z - 3.0), V(0.09, 1.9, z - 1.0), V(0.09, 2.0, z + 0.9), V(0.09, -0.6, z + 0.7), V(0.09, -0.7, z - 0.7)]], metal, x); }
    for (const s of [-1, 1] as const) {
      b.on(s);
      b.strut(V(s * 4.4, RISE * 4.4, le(4.4) - 0.04), V(s * 8.3, RISE * 8.3, le(8.3) - 0.04), 0.34, 'inside', 1); // air for four engines
      b.strut(V(s * 4.4, 0.52, le(4.4) - 0.02), V(s * 8.3, 0.58, le(8.3) - 0.02), 0.13, metal);
      b.strut(V(s * 4.4, -0.42, le(4.4) - 0.02), V(s * 8.3, -0.32, le(8.3) - 0.02), 0.13, metal);
      for (const x of [4.9, 5.9, 6.9, 7.9]) {
        const z = te(x);
        b.rod(0.42, 1.1, 0x6b6863, 'z', s * x, 0.12, z - 0.35, 0.46);
        b.rod(0.34, 0.03, 'inside', 'z', s * x, 0.12, z + 0.2);
        b.flame(s * x, 0.12, z + 0.2, 1.7, 0.2);
      }
      const p = b.at(0, s, 25.5, 0.2, true);
      b.blob(0.2, 0.15, 0.36, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
