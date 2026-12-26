import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * MacCready Gossamer Albatross (1979): 29.8 m span, 10.4 m long, 32 kg empty.
 * Carbon tube, foam ribs and clear plastic film, with a cyclist for an engine.
 * Bryan Allen pedalled it across the English Channel.
 */
const LE = 5.7, PROP = -1.05, POST = 8.35;
const FILM = '#dfe9ec', film = 0xdfe9ec, dull = 0xcbd8dc, tube = 0x34383c;
const body = sections([
  oval(5.35, 0.03, -2.0, -2.4), oval(5.8, 0.22, -1.86, -2.62, -2.2, 2.4, 3), oval(6.7, 0.27, -1.86, -2.68, -2.25, 2.4, 3), oval(7.6, 0.18, -1.86, -2.58, -2.2, 2.4, 3), oval(POST, 0.02, -1.95, -2.35),
]);
const W = tapered({ root: 1.95, tipChord: 0.85, tip: 14.88, last: 14.3, sweep: 0.028, round: 0.3 });

export const ALBATROSS: Airframe = {
  key: 'albatross', insignia: 'star30', scale: 0.46, offset: V(0, 0.92, -6.5), body, post: POST, metal: [5.35, 5.8], girth: 0.7, civil: true, flex: true,
  wings: [{ ...W, y: 0, le: LE, rise: 0.045, thick: 0.1, camber: 0.03, spars: [0.3, 0.7], ribs: ribsAt(0, 14.3, 0.7), sheet: 2048 }],
  cockpit: { z: 6.75, half: 0.38, width: 0.2, depth: 0.5 },
  canopy: {
    frame: 0xeef3f4, frames: [5.95, 6.7, 7.5],
    keys: [oval(5.35, 0.03, -0.35, -2.1, -1.2), oval(5.95, 0.27, -0.1, -1.95, -1.1, 3, 3), oval(6.7, 0.32, 0.0, -1.95, -1.1, 3, 3), oval(7.5, 0.2, -0.05, -1.95, -1.1, 3, 3), oval(8.3, 0.03, -0.3, -2.05, -1.2)],
  },
  tail: { // the stabiliser flies in front
    hingeZ: 1.0, y: 0.35, rudderY: 0.35, post: 1.0, thick: 0.07,
    elev: [[0.03, 0.55, 1], [2.3, 0.65], [2.6, 0.9], [2.55, 1.4], [2.3, 1.5], [0.03, 1.62, 1]],
    rudder: [[1.0, 0.33, 1], [1.0, 0.4, 1], [1.3, 0.4, 1], [1.3, 0.33, 1]],
  },
  muzzles: [V(-1, 0, 5), V(1, 0, 5)],
  prop: { radius: 1.95, z: 8.75, y: PROP, blades: 2 },
  paint: {
    seed: 1979, tape: ['#f2f6f7', '#f2f6f7'],
    top: (r, w) => { r.base({ c: FILM, r: 0.14, m: 0.1 }); for (let i = 1; i < 40; i++) { const x = i * 0.36; r.line((c) => { c.moveTo(x, -w.lead(x)); c.lineTo(x, -w.trail(x)); }, 0.018, { c: '#9fb4bb', a: 0.5 }); } }, under: (r) => r.base({ c: '#d3dfe3', r: 0.16, m: 0.1 }),
    flank: (r) => { r.base({ c: FILM, r: 0.16 }); }, metal: (r) => r.base({ c: FILM, r: 0.16 }),
    vert: (r) => r.base({ c: FILM, r: 0.16 }), horiz: (r) => { r.base({ c: FILM, r: 0.14 }); for (let i = 0; i < 8; i++) r.line((c) => { c.moveTo(-2, -2.6 + i * 0.7); c.lineTo(3, -2.6 + i * 0.7); }, 0.02, { c: '#9fb4bb', a: 0.6 }); },
  },
  low: { hull: [[5.35, film], [6.7, dull]], wing: [film, dull], under: dull, tailplane: film, fin: film, rudder: [film] },
  fit: (b) => {
    const king = V(0, 1.75, 6.35), keel = V(0, -2.62, 6.5);
    b.strut(V(0, 0.0, 6.35), king, 0.03, tube);
    b.strut(V(0, 0.33, 0.9), V(0, 0.02, 6.2), 0.045, tube); // bowsprit out to the stabiliser
    b.strut(V(0, 0.02, 6.2), V(0, PROP + 0.75, 8.55), 0.03, tube); b.strut(V(0, PROP + 0.75, 8.55), V(0, PROP - 0.05, 8.65), 0.025, tube); b.strut(V(0, -1.95, 7.6), V(0, PROP, 8.65), 0.025, tube);
    b.wire(king, V(0, 0.34, 1.0)); b.wire(keel, V(0, 0.32, 1.0)); b.wire(king, V(0, PROP + 0.75, 8.5));
    b.rod(0.1, 0.03, 'brass', 'x', 0, -2.12, 6.25); // cranks and chain
    b.strut(V(0, -2.12, 6.25), V(0, PROP, 8.5), 0.012, 'steel'); b.rod(0.05, 0.25, 'steel', 'z', 0, PROP, 8.66);
    b.strut(V(-0.14, -2.3, 6.25), V(-0.02, -2.12, 6.25), 0.015, 'steel'); b.strut(V(0.14, -1.94, 6.25), V(0.02, -2.12, 6.25), 0.015, 'steel');
    for (const z of [5.95, 7.35]) b.wheel(0, -2.68, z, 0.1, 0xb3352a);
    for (const s of [-1, 1] as const) {
      for (const x of [4, 8, 12]) { b.wire(king, b.at(0, s, x, 0.3, true)); b.wire(keel, b.at(0, s, x, 0.3, false)); }
      for (const x of [1.2, 2.4]) { b.wire(V(0, 0.95, 1.0), V(s * x, 0.36, 1.0)); b.wire(V(0, -0.2, 1.0), V(s * x, 0.34, 1.0)); }
      b.wire(b.at(0, s, 8, 0.3, false), V(s * 2.4, 0.35, 1.1));
      b.on(s); b.strut(b.at(0, s, 0.1, 0.3, false), b.at(0, s, 14.2, 0.3, false), 0.035, tube); b.on(0); // main spar tube
    }
    b.strut(V(0, -0.2, 1.0), V(0, 0.95, 1.0), 0.02, tube);
  },
};
