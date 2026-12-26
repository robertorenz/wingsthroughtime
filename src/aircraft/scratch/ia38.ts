import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, tipLight } from './parts';

/**
 * FMA I.Ae. 38 (1960): 32 m span, 13.5 m long. Reimar Horten's flying orange crate: a
 * wing with no tail at all, fins near its tips, four engines pushing from behind, and a
 * short deep body hung under the middle for six tonnes of fruit. After three photographs,
 * two of them supplied by the player: no lettering, humps over the engines, and a body
 * whose back slopes down to a low flat edge.
 */
const POST = 9.9, TIP = 16, Y = 0.85, RISE = 0.045, FIN = 12.4, IN = 3.6, OUT = 7.0;
const BARE = { c: '#bfc6c8', r: 0.32, m: 0.5 }, bare = 0xbfc6c8, dull = 0xa7b0b3, fabric = 0xdfe0d6, WINDOW = 0x2a363d;
const body = sections([
  oval(0, 0.25, 0.72, 0.34, 0.55), oval(0.4, 0.8, 1.08, 0.06, 0.55, 2.2, 2.2), oval(1.4, 1.35, 1.42, -0.68, 0.3, 2.4, 2.8), oval(2.8, 1.52, 1.5, -1.36, 0.1, 2.6, 3.6), oval(5.0, 1.55, 1.42, -1.55, 0, 2.6, 4), oval(6.8, 1.5, 1.0, -1.48, -0.2, 2.8, 4), oval(8.0, 1.42, 0.3, -1.36, -0.5, 3, 4), oval(9.0, 1.3, -0.5, -1.22, -0.85, 3, 3.4), oval(POST, 1.12, -1.02, -1.12, -1.07, 2.6, 2.6),
]);
const W = cranked([[0, 0.7], [2, 1.7], [15.4, 10.4], [TIP, 11.3]], [[0, 8.0], [2, 8.2], [15.4, 12.9], [TIP, 13.0]], 1.0);
const te = (x: number): number => W.le + W.trail(x), wy = (x: number): number => Y + x * RISE;
const finY = wy(FIN), finZ = te(FIN) - 1.5;

export const IA38: Airframe = {
  key: 'ia38', insignia: 'argentina', scale: 0.48, offset: V(0, 1.3, -5.6), body, post: POST, metal: [0, 1.0], girth: 2.9, flex: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.006, spars: [0.22, 0.7], taut: true, cuts: [IN, OUT, 10], aileron: { x0: 8.6, x1: 11.6, chord: 0.8 }, sheet: 2048 }],
  cockpit: { z: 1.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: finZ, y: finY, rudderY: finY + 0.2, post: finZ, twin: FIN, thick: 0.16,
    fin: [[finZ - 1.6, finY - 0.05, 1], [finZ - 1.25, finY + 0.55], [finZ - 0.9, finY + 1.2, 1], [finZ - 0.03, finY + 1.2, 1], [finZ - 0.03, finY - 0.15, 1]],
    rudder: [[finZ + 0.03, finY + 0.16, 1], [finZ + 0.03, finY + 1.25, 1], [finZ - 0.62, finY + 1.25, 1], [finZ - 0.4, finY + 2.1], [finZ - 0.1, finY + 2.3], [finZ + 0.8, finY + 2.28], [finZ + 1.12, finY + 2.1], [finZ + 1.45, finY + 0.2, 1]],
  },
  retract: { x: 1.2, y: -2.3, z: 5.9, r: 0.5, top: -1.2, door: bare, leg: 0.12, third: { y: -2.35, z: 0.9, r: 0.44, top: 0.0 }, more: [{ x: 1.2, y: -2.3, z: 4.3, r: 0.5, top: -1.2 }] },
  muzzles: [V(-2.5, 0.8, 2.6), V(2.5, 0.8, 2.6)],
  prop: { radius: 1.35, z: te(IN) + 0.95, x: IN, y: wy(IN) + 0.02, outer: { x: OUT, y: wy(OUT) + 0.02, z: te(OUT) + 0.95 }, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 38, tape: ['#bfc6c8', '#b2babc'],
    top: (r) => { r.base(BARE); seams(r, [2.2, 5.3, 8.6, 11.6], []); },
    under: (r) => r.base({ c: '#adb5b8', r: 0.38, m: 0.45 }),
    flank: (r) => { r.base(BARE); seams(r, [1.4, 2.8, 4.4, 6.0, 7.6], []); r.line((c) => { c.moveTo(6.2, -1.6); c.lineTo(6.7, 0.4); }, 0.05, { c: 'rgba(20,24,28,0.6)' }); },
    metal: (r) => r.base(BARE),
    vert: (r) => { r.base({ c: '#dfe0d6', r: 0.6 }); r.rect(finZ - 3, finY - 2, finZ, finY + 1.22, { c: '#98a2a6', r: 0.35, m: 0.5 }); for (const y of [0.7, 1.1, 1.5, 1.9]) r.line((c) => { c.moveTo(finZ + (y > 1.2 ? -0.5 : 0.05), finY + y); c.lineTo(finZ + 1.4, finY + y); }, 0.02, { c: 'rgba(60,60,50,0.3)' }); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: [[0, bare], [0.4, bare], [1.4, dull], [2.8, bare], [5.0, dull], [6.8, bare], [8.0, dull], [9.0, bare]], wing: [bare, dull], under: dull, tailplane: bare, fin: dull, rudder: [fabric] },
  fit: (b) => {
    const hood = [oval(0.3, 0.2, 0.98, 0.6), oval(0.75, 0.52, 1.55, 0.7, 1.05), oval(1.3, 0.62, 1.84, 0.9, 1.25), oval(2.1, 0.56, 1.78, 1.0, 1.3), oval(3.6, 0.1, 1.5, 1.2)];
    b.fairing(hood, bare);
    b.facets([...pane(sections(hood), 0.45, 1.05, 0.05, 0.6), ...pane(sections(hood), 0.5, 1.1, 0.68, 1.25), ...pane(sections(hood), 1.2, 1.85, 0.55, 1.15)], WINDOW);
    b.strut(V(0.3, 1.4, 3.6), V(0.3, 2.05, 3.6), 0.05, bare); b.blob(0.22, 0.12, 0.26, 0x33393c, 0.3, 2.1, 3.6); // the direction finder
    b.strut(V(0, 1.6, 2.9), V(0, 2.4, 3.1), 0.02, bare);
    for (const p of b.props) b.turned([[0.24, -0.3], [0.24, 0.02], [0.16, 0.26], [0.02, 0.42]], bare, 0, p);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [IN, OUT]) {
        const z = te(x), y = wy(x), f = W.le + W.lead(x), n = (at: number, w: number, up: number, down: number) => oval(at, w, y + up, y - down);
        b.fairing([n(f + 0.25, 0.3, 0.3, 0.0), n(f + 0.9, 0.62, 0.78, 0.1), n(f + 1.9, 0.76, 1.02, 0.2), n(z - 1.8, 0.72, 0.92, 0.36), n(z - 0.4, 0.5, 0.54, 0.4), n(z + 0.5, 0.33, 0.33, 0.32), n(z + 0.78, 0.25, 0.25, 0.25)], bare, s * x); // the hump over each engine
        for (const q of [-1, 1]) { b.blob(0.1, 0.17, 0.34, 'inside', s * x + q * 0.66, y + 0.52, z - 2.0); b.strut(V(s * x + q * 0.3, y - 0.3, z - 0.7), V(s * x + q * 0.36, y - 0.5, z - 0.2), 0.08, 0x4a3c32); b.flame(s * x + q * 0.37, y - 0.52, z - 0.14, 0.7, 0.08); }
      }
      b.on(0); for (const z of [3.2, 4.7]) b.blob(0.05, 0.19, 0.19, WINDOW, s * 1.52, -0.02, z); // two portholes under the wing
      tipLight(b, s, 15.6, 0.2, 2);
    }
  },
};
