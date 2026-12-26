import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered } from './parts';

/**
 * Messerschmitt Me 323 Gigant (1943): 55.2 m span, 28.2 m long. A glider so big that it was
 * given six engines: cloth over steel tubes, a nose that opens like a cupboard, struts to
 * hold up the wing, and ten wheels to roll over rough ground.
 */
const POST = 26.4, LE = 6.6, Y = 2.35, ENGINES = [4.9, 9.0, 13.1];
const DARK = '#3f4d42', GREEN = '#566349', BLUE = '#95afb8', YELLOW = '#cfa22e', INK = '#1d2022';
const dark = 0x46564a, green = 0x5d6c50, blue = 0x95afb8, GLASS = 0x2f3f49;
const body = sections([
  oval(0, 0.9, 0.5, -1.6, -0.5, 2.6), oval(0.5, 1.5, 1.5, -2.2, -0.4, 2.8, 3), oval(1.8, 1.78, 2.4, -2.45, -0.1, 3.2, 4), oval(4.0, 1.84, 2.7, -2.5, 0, 3.6, 5), oval(11.0, 1.84, 2.7, -2.45, 0, 3.6, 5), oval(16.0, 1.46, 2.6, -1.3, 0.6, 3.4, 4), oval(22.0, 0.8, 2.35, 0.5, 1.4, 3, 3), oval(POST, 0.26, 2.15, 1.35, 1.75),
]);
const W = tapered({ root: 7.6, tipChord: 2.7, tip: 27.6, last: 26.0, sweep: 0.05, round: 0.36 });
const wingY = (x: number): number => Y + x * 0.04;
const front = (x: number): number => LE + x * 0.05 - 2.6;

export const ME323: Airframe = {
  key: 'me323', insignia: 'balken', scale: 0.29, offset: V(0, 0.95, -4.4), body, post: POST, metal: [0, 1.6], girth: 3.6, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: 0.04, thick: 0.17, camber: 0.016, spars: [0.28, 0.68], ribs: ribsAt(0, 26.0, 1.3), taut: true, cuts: ENGINES,
    aileron: { x0: 16.5, x1: 25.6, chord: 1.1 }, top: { x: 21.0, f: 0.47, r: 1.2 }, under: { x: 21.0, f: 0.47, r: 1.5 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 25.6, y: 2.0, rudderY: 2.0, thick: 0.34,
    stab: [[0.05, 22.2, 1], [6.4, 23.2], [7.2, 23.7], [7.3, 25.54, 1], [0.05, 25.54, 1]],
    elev: [[0.4, 25.66, 1], [7.3, 25.66, 1], [7.1, 27.0], [6.4, 27.3], [0.7, 27.7, 1]],
    fin: [[21.4, 2.3, 1], [22.6, 3.2], [24.6, 7.0], [25.2, 7.4], [POST - 0.04, 7.5, 1], [POST - 0.04, 1.5, 1]],
    rudder: [[POST + 0.04, 1.4, 1], [POST + 0.04, 7.5, 1], [POST + 1.0, 7.4], [POST + 1.7, 6.6], [POST + 1.8, 2.4], [POST + 1.2, 1.4]],
  },
  side: { z: 17.6, y: 0.0, r: 0.95 },
  muzzles: [V(-0.9, 0.7, -0.3), V(0.9, 0.7, -0.3)],
  prop: { radius: 1.75, z: front(ENGINES[0]) - 0.32, x: ENGINES[0], y: wingY(ENGINES[0]), outer: { x: ENGINES[1], y: wingY(ENGINES[1]), z: front(ENGINES[1]) - 0.32 }, more: [{ x: ENGINES[2], y: wingY(ENGINES[2]), z: front(ENGINES[2]) - 0.32 }], blades: 3, tip: 0xcfa22e },
  paint: {
    seed: 323, tape: [DARK, BLUE],
    top: (r) => camo(r, [DARK, GREEN], 4.6, 1.4, 2), under: (r) => { r.base({ c: BLUE, r: 0.7 }); r.rect(24.4, -20, 29, 4, { c: YELLOW, r: 0.65 }); },
    flank: (r) => {
      camo(r, [DARK, GREEN], 4.6, 1.4, 2); belly(r, body, BLUE, 0.9);
      for (let z = 2.6; z < 26; z += 1.15) r.line((c) => { c.moveTo(z, -4); c.lineTo(z, 4); }, 0.05, { c: 'rgba(18,22,18,0.35)', h: 0.6 }); // cloth drawn tight over the ribs
      r.rect(20.6, -4, 22.0, 4, { c: YELLOW, r: 0.65 }); seams(r, [1.9], []);
      r.text('C8', 14.4, -0.7, 1.7, INK); r.text('GR', 19.65, -0.1, 1.0, INK);
    },
    metal: (r) => { camo(r, [DARK, GREEN], 4.6, 1.4, 2); belly(r, body, BLUE, 0.9); for (const v of [-1.2, 0.2, 1.3]) r.line((c) => { c.moveTo(0, v); c.lineTo(2, v); }, 0.05, { c: 'rgba(18,22,18,0.45)' }); },
    vert: (r) => camo(r, [DARK, GREEN], 3.6, 1.0, 2), horiz: (r) => camo(r, [DARK, GREEN], 3.6, 1.0, 2),
  },
  low: {
    hull: [[0, dark], [0.5, green], [1.8, dark], [4.0, green], [7.5, dark], [11.0, green], [16.0, dark], [20.6, 0xcfa22e], [22.0, green]], belly: blue,
    wing: [dark, green], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.02, -0.4], [0.18, -0.3], [0.3, -0.06], [0.32, 0.12]], dark, 0, p);
    b.fairing([oval(2.6, 0.9, 2.7, 2.2), oval(3.5, 1.2, 3.75, 2.2, 2.6, 3), oval(5.0, 1.24, 3.95, 2.2, 2.6, 3), oval(6.8, 1.1, 3.7, 2.2, 2.6, 2.6), oval(9.6, 0.5, 2.9, 2.3)], green); // the pilots' cabin, up on the roof
    const cab = sections([oval(2.6, 0.9, 2.7, 2.2), oval(3.5, 1.2, 3.75, 2.2, 2.6, 3), oval(5.0, 1.24, 3.95, 2.2, 2.6, 3), oval(6.8, 1.1, 3.7, 2.2, 2.6, 2.6)]);
    b.facets([...pane(cab, 2.95, 3.6, 0.05, 0.6), ...pane(cab, 3.0, 3.75, 0.7, 1.15), ...pane(cab, 3.95, 4.9, 0.72, 1.12), ...pane(cab, 5.1, 5.9, 0.76, 1.1), ...pane(body, 0.45, 0.95, 0.75, 1.15), ...Array.from({ length: 6 }, (_, i) => pane(body, 4.6 + i * 1.7, 5.3 + i * 1.7, 1.12, 1.26, 2)).flat()], GLASS);
    b.rod(0.06, 2.6, 0x23282a, 'y', 0, -0.4, -0.02); // where the two doors meet
    b.strut(V(0, 2.65, 12.0), V(0, 3.7, 12.3), 0.05, dark, 2.4); b.wire(V(0, 3.68, 12.3), V(0, 7.3, 25.4));
    b.blob(0.5, 0.36, 0.7, 'glass', 0, 2.84, 14.6); b.strut(V(0, 2.95, 14.8), V(0, 3.4, 16.2), 0.05, 'gun');
    for (const s of [-1, 1] as const) {
      b.rod(0.05, 1.2, 'gun', 'z', s * 0.9, 0.6, 0.2); b.blob(0.26, 0.26, 0.3, 'glass', s * 0.9, 0.6, 0.55);
      // Five wheels a side in a long trouser.
      b.fairing([oval(1.9, 0.1, -2.1, -2.5), oval(2.9, 0.46, -1.7, -2.75, -2.2, 3), oval(9.4, 0.5, -1.5, -2.75, -2.1, 3), oval(11.2, 0.12, -1.7, -2.2)], green, s * 2.1);
      [3.0, 4.3].forEach((z) => b.wheel(s * 2.12, -2.75, z, 0.5, 0x59605a)); [6.0, 7.45, 8.9].forEach((z) => b.wheel(s * 2.12, -2.62, z, 0.66, 0x59605a));
      b.strut(V(s * 7.0, 2.25, 24.2), V(s * 0.6, 0.9, 23.6), 0.09, green, 2.4); b.strut(V(s * 4.4, 2.2, 24.0), V(s * 0.15, 5.6, 24.6), 0.05, green, 2.4);
      b.on(s);
      for (const f of [0.26, 0.62]) b.strut(V(s * 1.8, -1.2, LE + 1.2 + f * 5), b.at(0, s, 10.9, f, false), 0.15, dark, 2.6); // wing struts
      for (const x of ENGINES) { radialPod(b, s * x, wingY(x), front(x), 1.12, dark, green); b.rod(0.12, 1.2, 0x5b4636, 'z', s * x + 0.6, wingY(x) - 0.5, front(x) + 1.8); b.flame(s * x + 0.6, wingY(x) - 0.5, front(x) + 2.5, 0.7, 0.08); }
      b.fairing([oval(LE - 0.6, 0.3, wingY(6.95) + 0.3, wingY(6.95) - 0.3), oval(LE + 0.6, 0.62, wingY(6.95) + 0.85, wingY(6.95) - 0.4), oval(LE + 3.6, 0.1, wingY(6.95) + 0.5, wingY(6.95))], green, s * 6.95); // an engineer's cabin in each wing
      const p = b.at(0, s, 26.6, 0.25, true); b.blob(0.18, 0.12, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
