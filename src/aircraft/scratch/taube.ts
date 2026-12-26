import { type Airframe } from './assemble';
import { V, ribsAt, sections, tipCurve } from './kit';
import { oval } from './parts';

/**
 * Rumpler Taube (1910): 14.3 m span, 9.9 m long. Igo Etrich copied the shape
 * of its wings from a gliding seed, but everybody saw a dove. No ailerons:
 * wires bend the tips, and the fan of the tail.
 */
const POST = 8.9, TIP = 7.15, LE = 1.55;
const CLOTH = '#dccfa6', cloth = 0xdccfa6, shade = 0xc9ba8e, INK = '#1b1a1c', wood = 0x8f673c;
const body = sections([
  oval(0.15, 0.28, 0.24, -0.36, -0.04, 3, 3), oval(0.9, 0.4, 0.36, -0.5, -0.05, 3.4, 4), oval(2.4, 0.45, 0.48, -0.55, -0.02, 3.2, 5), oval(4.2, 0.4, 0.46, -0.5, 0, 3.2, 5), oval(6.4, 0.22, 0.34, -0.28, 0.04, 3, 5), oval(POST, 0.04, 0.2, -0.02, 0.1, 2.4, 3),
]);
/** Feathered planform: the tips sweep back and spread past the trailing edge. */
const front = (x: number) => 0.03 * x + 2.75 * Math.max(0, (x - 4.1) / (TIP - 4.1)) ** 2.3;
const rear = (x: number) => 2.45 + 1.45 * Math.max(0, (x - 3.4) / (TIP - 3.4)) ** 1.5;
const close = (x: number) => ((rear(x) - front(x)) / 2) * tipCurve(x, 6.45, TIP);

export const TAUBE: Airframe = {
  key: 'taube', insignia: 'cross', scale: 0.74, offset: V(0, 0.85, -3.0), body, post: POST, metal: [0.15, 1.75], girth: 1.0,
  crew: [{ z: 2.35, half: 0.36, width: 0.28 }],
  wings: [{
    chord: 2.45, tip: TIP, lead: (x) => front(x) + close(x), trail: (x) => rear(x) - close(x), y: 0.18, le: LE, ribs: ribsAt(0.3, 6.45, 0.36), rise: 0.055,
    thick: 0.035, camber: 0.04, spars: [0.1, 0.42, 0.72], top: { x: 5.0, f: 0.5, r: 0.72 }, under: { x: 5.0, f: 0.5, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3.45, half: 0.38, width: 0.28 },
  tail: {
    hingeZ: 8.7, y: 0.14, rudderY: 0.1,
    stab: [[0.03, 6.7, 1], [0.4, 6.95], [1.05, 7.8], [1.75, 8.5], [1.85, 8.68, 1], [0.03, 8.68, 1]],
    elev: [[0.05, 8.72, 1], [1.88, 8.72, 1], [2.1, 9.2], [1.9, 9.65], [1.3, 9.85], [0.6, 9.8], [0.1, 9.6, 1]],
    fin: [[7.3, 0.28, 1], [POST - 0.012, 1.0, 1], [POST - 0.012, 0.15, 1]], keel: [[7.5, -0.12, 1], [POST - 0.012, -0.02, 1], [POST - 0.012, -0.6, 1]],
    rudder: [[POST + 0.012, -0.62, 1], [POST + 0.012, 1.02, 1], [POST + 0.35, 0.95], [POST + 0.62, 0.6], [POST + 0.62, -0.25], [POST + 0.35, -0.58]],
  },
  gear: { y: -1.32, z: 1.75, track: 0.85, r: 0.38, legs: [V(0.38, -0.46, 1.05), V(0.42, -0.5, 2.7)], leg: wood, cover: 0xcfc39c },
  muzzles: [V(-0.8, 0.2, 1.4), V(0.8, 0.2, 1.4)],
  prop: { radius: 1.35, z: -0.05 },
  rudderMark: { z: POST + 0.3, y: 0.3, r: 0.26 },
  paint: {
    seed: 1910, tape: ['#ece2c2', '#e4d8b2'],
    top: (r) => r.base({ c: CLOTH, r: 0.75 }), under: (r) => r.base({ c: '#d0c196', r: 0.78 }),
    flank: (r) => { r.base({ c: CLOTH, r: 0.75 }); for (const z of [2.9, 4.1, 5.1, 6.1, 7.0, 7.9]) r.rect(z - 0.014, -1, z + 0.014, 1, { c: '#8a7446', a: 0.35, h: 0.58 }); r.text('TAUBE', 5.0, -0.04, 0.3, INK); },
    metal: (r) => { r.base({ c: '#a9adab', r: 0.4, m: 0.5 }); r.screws(1.66, -0.9, 1.66, 0.9); for (let i = 0; i < 6; i++) r.fill((c) => c.ellipse(0.55 + i * 0.16, -0.12, 0.025, 0.12, 0.2, 0, 7), { c: '#23221f', h: 0.3 }); },
    vert: (r) => r.base({ c: CLOTH, r: 0.75 }),
    horiz: (r) => { r.base({ c: CLOTH, r: 0.75 }); for (let i = 0; i < 9; i++) r.line((c) => { c.moveTo(0, -6.4); c.lineTo(0.1 + i * 0.27, -9.9); }, 0.018, { c: '#8a7446', a: 0.45 }); }, // quills
  },
  low: { hull: [[0.15, 0xa9adab], [0.9, 0x9a9e9c], [1.75, cloth], [3.0, shade], [4.2, cloth], [6.4, shade]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    // ---- Mercedes six, its cylinders in the open
    for (let i = 0; i < 6; i++) { b.rod(0.075, 0.3, 'cylinder', 'y', 0, 0.42, 0.42 + i * 0.19); b.rod(0.03, 0.05, 'brass', 'y', 0, 0.6, 0.42 + i * 0.19); }
    b.rod(0.045, 1.15, 'copper', 'z', 0.15, 0.5, 0.92);
    b.strut(V(0.15, 0.5, 1.45), V(0.32, 0.62, 1.85), 0.045, 'copper');
    b.flame(0.33, 0.62, 1.88, 0.3, 0.04);
    b.rod(0.06, 0.24, 'steel', 'z', 0, 0, 0.02);
    b.strut(V(0, -1.38, 0.9), V(0, -1.34, 2.6), 0.035, 'ash', 1.6); // skid between the wheels
    b.strut(V(0, -1.34, 1.1), V(0, -0.48, 1.05), 0.025, 'steel'); b.strut(V(0, -1.34, 2.4), V(0, -0.52, 2.7), 0.025, 'steel');
    b.strut(V(0, -0.1, 8.0), V(0, -0.62, 8.35), 0.024, 'ash', 1.4);
    const king = V(0, 1.35, 2.15);
    for (const x of [-0.3, 0.3]) for (const z of [1.7, 2.75]) b.strut(V(x, 0.42, z), king, 0.02, 'steel');
    for (const s of [-1, 1] as const) {
      b.box(0.05, 0.42, 0.75, 'brass', s * 0.47, 0.05, 1.05); // ear radiators
      // ---- the "bridge": a trussed girder slung under each wing
      const deck = (x: number) => V(s * x, -0.62 + x * 0.075, LE + 1.05);
      b.strut(V(s * 0.42, -0.5, LE + 1.05), deck(4.7), 0.026, 'steel', 1.6);
      [1.6, 3.1, 4.7].forEach((x, i, all) => {
        for (const f of [0.1, 0.72]) b.strut(deck(x), b.at(0, s, x, f, false), 0.018, 'steel');
        b.wire(deck(i ? all[i - 1] : 0.5), b.at(0, s, x, 0.42, false));
        b.wire(deck(x), b.at(0, s, i ? all[i - 1] : 0.5, 0.42, false));
      });
      const post = b.at(0, s, 4.7, 0.42, true).add(V(0, 0.62, 0));
      b.strut(b.at(0, s, 4.7, 0.42, true), post, 0.02, 'steel');
      for (const [x, f] of [[6.5, 0.3], [6.6, 0.75], [5.9, 0.9], [3.2, 0.42]]) b.wire(post, b.at(0, s, x, f, true));
      for (const [x, f] of [[6.5, 0.3], [6.6, 0.75]]) b.wire(deck(4.7), b.at(0, s, x, f, false));
      for (const x of [1.7, 3.4, 4.7]) for (const f of [0.1, 0.72]) b.wire(king, b.at(0, s, x, f, true));
      b.wire(V(s * 1.5, 0.16, 8.6), V(0, 0.95, 8.85)); b.wire(V(s * 1.5, 0.12, 8.6), V(0, -0.55, 8.85));
    }
  },
};
