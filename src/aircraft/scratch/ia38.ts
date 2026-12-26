import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, tipLight } from './parts';

/**
 * FMA I.Ae. 38 (1960): 32 m span, 13.5 m long. Reimar Horten's flying orange crate: a
 * wing with no tail at all, fins near its tips, four engines pushing from behind, and a
 * short round body hung under the middle for six tonnes of fruit.
 */
const POST = 10.6, TIP = 16, Y = 0.85, RISE = 0.045, FIN = 13.2, IN = 3.6, OUT = 7.0;
const BARE = { c: '#bfc6c8', r: 0.32, m: 0.5 }, INK = '#22262a', bare = 0xbfc6c8, dull = 0xa7b0b3, WINDOW = 0x2a363d;
const body = sections([
  oval(0, 0.3, -0.2, -0.9), oval(0.5, 1.0, 0.45, -1.4, -0.45), oval(1.6, 1.4, 1.1, -1.65, -0.25, 2.3, 2.6), oval(3.2, 1.5, 1.35, -1.7, -0.15, 2.4, 3), oval(6.0, 1.5, 1.35, -1.65, -0.15, 2.4, 3), oval(8.2, 1.2, 1.25, -1.05, 0.1, 2.3, 2.6), oval(POST, 0.35, 1.0, 0.45, 0.75),
]);
const W = cranked([[0, 1.9], [2, 2.5], [15.4, 8.5], [TIP, 9.4]], [[0, 9.2], [2, 8.7], [15.4, 10.7], [TIP, 10.7]], 1.0);
const te = (x: number): number => W.le + W.trail(x), wy = (x: number): number => Y + x * RISE;
const finY = wy(FIN), finZ = te(FIN);

export const IA38: Airframe = {
  key: 'ia38', insignia: 'argentina', scale: 0.48, offset: V(0, 1.3, -5.6), body, post: POST, metal: [0, 1.0], girth: 2.9, flex: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.006, spars: [0.22, 0.7], taut: true, cuts: [IN, OUT, 10], aileron: { x0: 8.6, x1: 12.6, chord: 0.8 }, top: { x: 10.2, f: 0.46, r: 0.85 }, under: { x: 10.2, f: 0.46, r: 0.85 }, sheet: 2048 }],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: finZ, y: finY, rudderY: finY, post: finZ + 0.35, twin: FIN, thick: 0.16,
    fin: sharp([finZ - 2.0, finY - 0.9], [finZ - 1.75, finY + 0.4], [finZ - 0.95, finY + 2.35], [finZ + 0.32, finY + 2.35], [finZ + 0.32, finY - 1.05]),
    rudder: sharp([finZ + 0.38, finY - 1.0], [finZ + 0.38, finY + 2.35], [finZ + 1.0, finY + 2.3], [finZ + 1.35, finY - 0.9]),
  },
  retract: { x: 1.75, y: -2.5, z: 6.4, r: 0.5, top: -1.0, door: bare, leg: 0.12, third: { y: -2.5, z: 1.5, r: 0.42, top: -1.2 }, more: [{ x: 1.75, y: -2.5, z: 5.2, r: 0.5, top: -1.0 }] },
  muzzles: [V(-2.5, 0.8, 2.6), V(2.5, 0.8, 2.6)],
  prop: { radius: 1.35, z: te(IN) + 1.15, x: IN, y: wy(IN) + 0.02, outer: { x: OUT, y: wy(OUT) + 0.02, z: te(OUT) + 1.15 }, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 38, tape: ['#bfc6c8', '#b2babc'],
    top: (r, w) => {
      r.base(BARE); seams(r, [2.2, 5.3, 8.6, 11.6], []);
      for (const x of [IN, OUT]) { const q = w.trail(x); r.rect(x - 0.62, -q, x + 0.62, -q + 2.3, { c: '#98a1a5', r: 0.42, m: 0.5 }); for (let i = 0; i < 4; i++) r.rect(x - 0.4, -q + 1.4 + i * 0.16, x + 0.4, -q + 1.48 + i * 0.16, { c: '#33393c' }); }
    },
    under: (r) => r.base({ c: '#adb5b8', r: 0.38, m: 0.45 }),
    flank: (r) => { r.base(BARE); panels(r, [1.7, 3.2, 4.8, 6.4, 8.0], [-0.7, 0.4]); r.text('FUERZA AEREA ARGENTINA', 4.7, -0.12, 0.32, INK); r.text('I.Ae. 38', 3.3, -0.75, 0.42, INK); r.line((c) => { c.moveTo(6.6, -1.7); c.lineTo(6.9, 0.3); c.lineTo(9.8, 0.3); }, 0.06, { c: 'rgba(20,24,28,0.6)' }); },
    metal: (r) => r.base(BARE),
    vert: (r) => { r.base(BARE); ['#74acd6', '#f0ede2', '#74acd6'].forEach((c, i) => r.rect(finZ + 0.36, finY + 1.2 - i * 0.6, finZ + 2, finY + 1.8 - i * 0.6, { c })); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: [[0, bare], [0.5, bare], [1.6, dull], [3.2, bare], [6.0, dull], [8.2, bare]], wing: [bare, dull], under: dull, tailplane: bare, fin: bare, rudder: [0xe8ebe6] },
  fit: (b) => {
    const hood = [oval(1.0, 0.24, 0.9, 0.5), oval(1.5, 0.7, 1.5, 0.6, 1.0), oval(2.3, 0.82, 1.78, 0.8, 1.15), oval(3.6, 0.6, 1.62, 1.0, 1.25), oval(4.8, 0.1, 1.4, 1.2)];
    b.fairing(hood, bare);
    b.facets([...pane(sections(hood), 1.2, 1.85, 0.05, 0.62), ...pane(sections(hood), 1.3, 1.95, 0.7, 1.3), ...pane(sections(hood), 2.05, 2.8, 0.55, 1.25)], WINDOW);
    b.facets([0, 1, 2].flatMap((i) => pane(body, 3.4 + i * 1.1, 3.85 + i * 1.1, 1.3, 1.52)), WINDOW);
    b.strut(V(0, 1.6, 4.0), V(0, 2.3, 4.2), 0.03, bare, 2.4);
    for (const p of b.props) b.turned([[0.24, -0.3], [0.24, 0.02], [0.16, 0.26], [0.02, 0.42]], bare, 0, p);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [IN, OUT]) {
        const z = te(x), y = wy(x), n = (dz: number, r: number) => oval(z + dz, r, y + r, y - r);
        b.fairing([n(-3.2, 0.3), n(-2.2, 0.62), n(-0.8, 0.66), n(0.4, 0.44), n(0.95, 0.26)], bare, s * x);
        const f = b.at(0, s, x, 0.01, true); b.box(1.1, 0.24, 0.06, 'inside', s * x, f.y - 0.04, f.z - 0.1);
        for (const q of [-1, 1]) { b.strut(V(s * x + q * 0.45, y - 0.35, z - 0.9), V(s * x + q * 0.6, y - 0.42, z - 0.3), 0.08, 0x4a3c32); b.flame(s * x + q * 0.62, y - 0.43, z - 0.25, 0.7, 0.08); }
      }
      b.on(0); tipLight(b, s, 15.6, 0.2, 2);
    }
  },
};
