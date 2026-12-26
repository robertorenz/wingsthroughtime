import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp } from './parts';

/**
 * Bell Boeing V-22 Osprey (2007): 25.8 m across its rotors, 17.5 m long. A box
 * for 24 marines with a short wing on its roof, and at each end of that an
 * engine that tips up, so it rises like a helicopter and flies like a plane.
 */
const POST = 16.4, HIGH = 1.62, HUB = 6.98, PIVOT = 7.35, FIN = 2.62, NACELLE = 1.98;
const GREY = '#7f8a91', PALE = '#98a2a7', DARK = '#3c444a', INK = '#2b3238';
const grey = 0x848f96, deep = 0x747f86, pale = 0x9aa4a9, dark = 0x3c444a, WINDOW = 0x141a1f;
const body = sections([
  oval(0, 0.2, -0.5, -0.86, -0.7), oval(0.5, 0.66, -0.06, -1.2, -0.68), oval(1.5, 1.0, 0.44, -1.46, -0.5, 2.1), oval(2.8, 1.18, 1.18, -1.58, -0.2, 2.3, 2.8), oval(4.2, 1.24, 1.36, -1.62, 0, 2.8, 3.6),
  oval(11.2, 1.24, 1.36, -1.62, 0, 2.8, 3.6), oval(14.0, 1.0, 1.36, -0.62, 0.4, 2.8, 3), oval(POST, 0.62, 1.3, 0.24, 0.8, 2.6, 2.6),
]);
const W = cranked([[0, 6.6], [6.4, 5.95], [6.5, 6.0]], [[0, 9.15], [6.5, 8.5]], 0.6);
const RISE = 0.055;

export const V22: Airframe = {
  key: 'v22', insignia: 'starGrey', scale: 0.52, offset: V(0, 1.05, -7.6), body, post: POST, metal: [0, 1.0], girth: 2.8, flex: true, modern: true, sealed: true,
  wings: [{ ...W, y: HIGH, rise: RISE, thick: 0.21, camber: 0.01, spars: [0.2, 0.7], taut: true, split: true, aileron: { x0: 1.6, x1: 6.1, chord: 0.66 }, sheet: 1024 }],
  cockpit: { z: 2.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 16.6, y: 1.14, rudderY: 1.2, post: 16.9, twin: FIN, thick: 0.16,
    stab: sharp([0.1, 15.1], [2.6, 15.1], [2.6, 16.55], [0.1, 16.55]), elev: sharp([0.2, 16.63], [2.5, 16.63], [2.5, 17.2], [0.2, 17.2]),
    fin: sharp([15.0, 1.14], [15.9, 2.7], [16.86, 2.7], [16.86, 1.14]), keel: sharp([15.0, 1.14], [16.86, 1.14], [16.86, -0.3], [15.75, -0.3]),
    rudder: sharp([16.94, -0.26], [16.94, 2.66], [17.5, 2.6], [17.6, 1.1], [17.5, -0.26]),
  },
  side: { z: 12.3, y: 0.3, r: 0.42 },
  retract: { x: 1.42, y: -2.2, z: 9.5, r: 0.36, top: -1.0, door: deep, leg: 0.09, third: { y: -2.24, z: 2.5, r: 0.28, top: -1.2 } },
  muzzles: [V(-0.4, -1.8, 4.4), V(0.4, -1.8, 4.4)],
  prop: { radius: 5.7, z: PIVOT - 3.2, x: HUB, y: NACELLE, blades: 3, tip: 0xc9ced0 },
  paint: {
    seed: 22, tape: [GREY, PALE],
    top: (r) => { r.base({ c: GREY, r: 0.6 }); seams(r, [1.5, 3.8], []); }, under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.6 });
      r.rect(0, -5, 20, -0.75, { c: PALE, r: 0.6 });
      seams(r, [3.4, 5.4, 7.4, 9.4, 11.4, 13.2], [0.95]);
      r.line((c) => c.rect(3.75, -1.0, 1.0, 1.75), 0.05, { c: DARK, a: 0.8 }); // crew door
      r.line((c) => { c.moveTo(11.4, -1.5); c.lineTo(15.2, 0.1); }, 0.06, { c: DARK, a: 0.8 }); // edge of the ramp
      r.text('MARINES', 8.2, 0.44, 0.6, INK);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.6 }); r.rect(-1, -4, 2, -0.75, { c: PALE, r: 0.6 }); },
    vert: (r) => { r.base({ c: GREY, r: 0.6 }); r.text('YP', 16.2, 1.4, 0.7, INK); r.rect(14, 2.3, 18, 2.52, { c: '#9d2f27', r: 0.55 }); r.text('05', 16.3, 0.4, 0.42, INK); },
    horiz: (r) => r.base({ c: GREY, r: 0.6 }),
  },
  low: {
    hull: [[0, deep], [0.5, grey], [1.5, deep], [2.8, grey], [4.2, deep], [6.5, grey], [9, deep], [11.2, grey], [14, deep]], belly: pale,
    wing: [grey, deep], under: pale, tailplane: grey, fin: grey, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 1.6, 2.6, 0.06, 0.5), ...pane(body, 1.7, 2.75, 0.58, 1.02), ...pane(body, 2.9, 3.6, 0.88, 1.16), ...pane(body, 1.3, 2.1, 1.12, 1.42),
      ...pane(body, 5.9, 6.4, 1.14, 1.3, 2), ...pane(body, 9.2, 9.7, 1.14, 1.3, 2),
    ], WINDOW);
    b.fairing([oval(5.2, 0.4, 1.5, 1.0, 1.24, 2.6), oval(6.3, 1.1, 1.96, 0.9, 1.3, 2.8), oval(9.0, 1.1, 1.96, 0.9, 1.3, 2.8), oval(11.6, 0.4, 1.5, 1.0, 1.24, 2.6)], grey); // where the whole wing turns, to fit aboard ship
    b.strut(V(0.42, -0.35, 1.0), V(0.42, -0.2, -1.2), 0.06, deep); // refuelling probe
    b.blob(0.26, 0.26, 0.3, dark, 0, -0.98, 0.3); // infra-red eye
    b.box(1.7, 0.06, 2.4, 0x5c666c, 0, -0.62, 13.2, -0.4); // ramp
    for (const s of [-1, 1] as const) {
      b.fairing([oval(6.6, 0.08, -0.7, -1.2, -0.95, 2.4), oval(7.8, 0.42, -0.5, -1.62, -1.0, 2.6), oval(10.8, 0.42, -0.5, -1.62, -1.0, 2.6), oval(12.4, 0.08, -0.6, -1.1, -0.85, 2.4)], grey, s * 1.2); // sponson: wheels and fuel
      b.swivel(s * HUB, NACELLE, PIVOT, () => { // engine, gearbox and rotor turn together
        const n = (z: number, w: number, top: number, bot: number) => oval(z, w, top, bot, (top + bot) / 2, 2.6, 2.8);
        b.fairing([n(-2.95, 0.42, 0.42, -0.42), n(-2.4, 0.56, 0.56, -0.62), n(-1.2, 0.62, 0.6, -0.92), n(0.6, 0.64, 0.62, -1.02), n(1.7, 0.56, 0.4, -0.98), n(2.3, 0.4, 0.1, -0.86)], grey);
        b.fairing([oval(-3.9, 0.02, 0.02, -0.02), oval(-3.6, 0.24, 0.24, -0.24), oval(-3.1, 0.4, 0.4, -0.4), oval(-2.9, 0.42, 0.42, -0.42)], deep); // spinner
        b.rod(0.36, 0.5, 0x4d4a47, 'z', 0, -0.4, 2.45, 0.44); b.rod(0.32, 0.02, 'inside', 'z', 0, -0.4, 2.72);
        b.flame(0, -0.4, 2.74, 0.9, 0.16);
        for (const q of [-1, 1]) b.box(0.03, 0.34, 0.5, 'inside', q * 0.61, -0.4, -1.5); // intakes
      }, s < 0 ? 0 : 1);
    }
  },
};
