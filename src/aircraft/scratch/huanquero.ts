import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, radialPod, seams, sharp, tipLight } from './parts';

/**
 * FMA I.A. 35 Huanquero (1953): 19.6 m span, 13.98 m long. Kurt Tank's team again, with a
 * plain honest twin that did every job. The shape follows a photograph of the early Ea-004
 * and the paint and side view follow a colour photograph of A-316 in 1970, both supplied by
 * the player: brick brown, sand and green over blue, with rockets and bombs under the wings.
 */
const POST = 12.9, ENG = 2.75, Y = -0.45, RISE = 0.075, TIP = 9.8, FIN = 2.55, podY = Y + ENG * RISE + 0.1, podZ = 2.2;
const EARTH = '#8f4836', GREEN = '#59614a', SAND = '#c4a679', SKY = '#5f93a6', INK = '#1f2224';
const earth = 0x8f4836, green = 0x59614a, sand = 0xc4a679, sky = 0x5f93a6, black = 0x25282b, DARK = 0x22303a;
/** Its camouflage from nose to tail: where each colour starts. */
const ZONES: [number, string][] = [[-1, GREEN], [2.0, EARTH], [3.05, GREEN], [4.6, SAND], [6.1, EARTH], [7.4, GREEN], [9.2, SAND], [10.95, GREEN]];
const body = sections([
  oval(0, 0.22, 0.42, 0.14, 0.3), oval(0.2, 0.42, 0.54, -0.18, 0.22), oval(0.45, 0.56, 0.66, -0.4, 0.16, 2.2, 2.4), oval(0.8, 0.66, 0.9, -0.5, 0.14, 2.3, 2.6), oval(1.2, 0.73, 1.13, -0.57, 0.14, 2.6, 2.9), oval(2.2, 0.78, 1.17, -0.64, 0.14, 2.8, 3), oval(5.0, 0.78, 1.14, -0.7, 0.12, 2.8, 3), oval(7.3, 0.75, 1.08, -0.68, 0.12, 2.7, 3), oval(8.7, 0.6, 1.02, -0.22, 0.32, 2.6, 2.6), oval(11.0, 0.4, 0.92, -0.04, 0.42, 2.4, 2.4), oval(12.4, 0.28, 0.84, 0.06, 0.46), oval(POST, 0.14, 0.78, 0.2, 0.5),
]);
const W = cranked([[0, 3.85], [ENG, 3.95], [9.3, 4.75], [TIP, 5.2]], [[0, 6.75], [ENG, 6.65], [9.3, 6.1], [TIP, 5.95]], 0.6);

export const HUANQUERO: Airframe = {
  key: 'huanquero', insignia: 'argentina', scale: 0.72, offset: V(0, 1.2, -4.6), body, post: POST, metal: [0, 0.75], girth: 1.95, flex: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.26, 0.7], taut: true, cuts: [...W.cuts, 5.6], aileron: { x0: 6.0, x1: 9.1, chord: 0.42 }, top: { x: 7.3, f: 0.47, r: 0.58 }, under: { x: 7.3, f: 0.47, r: 0.58 }, sheet: 2048 }],
  cockpit: { z: 1.9, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.1, y: 0.92, rudderY: 0.92, post: 13.15, twin: FIN, thick: 0.11,
    stab: sharp([0.03, 11.9], [FIN, 12.2], [FIN, 13.08], [0.03, 12.95]),
    elev: sharp([0.12, 13.0], [FIN - 0.12, 13.12], [FIN - 0.12, 13.5], [0.12, 13.4]),
    fin: [[12.45, 0.12, 1], [12.4, 1.75], [12.5, 1.9], [13.13, 1.98, 1], [13.13, 0.02, 1]],
    rudder: [[13.17, 0.02, 1], [13.17, 1.98, 1], [13.72, 1.92], [13.86, 1.78], [13.9, 0.22], [13.76, 0.06]],
  },
  side: { z: 8.55, y: 0.36, r: 0.3 },
  retract: { x: ENG, y: -1.75, z: 5.3, r: 0.4, top: -0.5, door: sky, leg: 0.09, third: { y: -1.78, z: 1.8, r: 0.32, top: -0.6 } },
  muzzles: [V(-0.36, -0.5, 0.3), V(0.36, -0.5, 0.3)],
  prop: { radius: 1.45, z: podZ - 0.26, x: ENG, y: podY, blades: 3, tip: 0xe0b32e },
  paint: {
    seed: 316, tape: [EARTH, SKY],
    top: (r) => { camo(r, [EARTH, GREEN, SAND], 2.4, 0.7, 1); seams(r, [1.6, 4.4, 6.6], []); }, under: (r, _w, side) => { r.base({ c: SKY, r: 0.6 }); if (side < 0) r.text('A-316', 5.4, -1.1, 0.85, INK); },
    flank: (r) => {
      ZONES.forEach(([z, c], k) => r.fill((p) => { for (let j = 0; j <= 16; j++) { const v = -2 + j * 0.25; p.lineTo(z + 0.16 * Math.sin(v * 3 + k * 1.7) + v * 0.12, v); } p.lineTo(15, 2); p.lineTo(15, -2); }, { c, r: 0.6 }));
      belly(r, body, SKY, 0.2); panels(r, [3.6, 5.4, 7.2, 9.0, 10.6], [0.3]);
      r.rect(12.3, -2, 14, 3, { c: '#33362f', r: 0.5 }); r.text('FUERZA AEREA ARGENTINA', 2.02, 0.16, 0.16, INK); r.text('A-316', 9.95, 0.0, 0.36, INK);
      r.rect(2.42, 0.42, 2.52, 3, { c: '#d9a52a' }); r.rect(6.95, -0.42, 7.02, 0.05, { c: '#d9a52a' });
    },
    metal: (r) => { // clear panels in a pale frame for the bomb-aimer
      r.base({ c: '#4a626e', r: 0.12, m: 0.2 }); for (const v of [-0.4, -0.05, 0.3]) r.line((c) => { c.moveTo(0, v * 0.4); c.lineTo(0.8, v); }, 0.05, { c: '#c9ccc8' }); r.rect(0.3, -3, 0.36, 3, { c: '#c9ccc8' }); r.rect(0.68, -3, 2, 3, { c: '#c9ccc8' });
    },
    vert: (r) => {
      r.base({ c: GREEN, r: 0.6 }); r.rect(12, -1, 15, 0.4, { c: SKY, r: 0.6 });
      ['#74acd6', '#f0ede2', '#74acd6'].forEach((c, i) => r.rect(12.6, 1.3 - i * 0.13, 13.12, 1.43 - i * 0.13, { c })); r.fill((c) => c.arc(12.86, 1.235, 0.045, 0, 7), { c: '#d9a52a' });
    },
    horiz: (r) => r.base({ c: GREEN, r: 0.6 }),
  },
  low: { hull: [[0, DARK], [0.8, green], [2.2, earth], [3.05, green], [5.0, sand], [6.1, earth], [7.3, green], [8.7, green], [9.4, sand], [11.0, green], [12.4, black]], belly: sky, wing: [earth, green, sand], under: sky, tailplane: green, fin: green, rudder: [green] },
  fit: (b) => {
    b.facets([...pane(body, 0.48, 1.16, 0.05, 0.42), ...pane(body, 0.5, 1.18, 0.48, 0.95), ...pane(body, 1.24, 1.66, 0.6, 1.02), ...pane(body, 1.72, 2.2, 0.6, 1.02), ...pane(body, 3.4, 4.1, 0.9, 1.22)], DARK);
    for (const p of b.props) b.turned([[0.02, -0.34], [0.1, -0.3], [0.16, -0.14], [0.17, 0.1]], 0xc99a2a, 0, p);
    b.strut(V(0, 1.1, 1.3), V(0, 1.42, 0.8), 0.015, 'gun'); // the pitot tube over the windscreen
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.42, -0.3, 0.45);
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 0.88, sky, black);
      b.fairing([oval(podZ + 1.0, 0.34, podY - 0.3, podY - 0.74), oval(podZ + 2.3, 0.46, podY, podY - 0.8), oval(podZ + 3.9, 0.34, podY, podY - 0.6), oval(podZ + 5.4, 0.05, podY, podY - 0.1)], sky, s * ENG);
      const cap = (z: number, w: number): ReturnType<typeof oval> => oval(podZ + z, w, podY + w, podY - 0.02, podY + 0.02);
      b.fairing([cap(0.02, 0.56), cap(0.2, 0.625), cap(0.88, 0.64), cap(1.0, 0.58), cap(2.3, 0.55), cap(3.9, 0.39), cap(4.95, 0.08)], earth, s * ENG); // camouflage on top
      for (const [x, r] of [[4.5, 0.09], [5.0, 0.09], [3.75, 0.17]]) { // two rockets and a bomb
        const p = b.at(0, s, x, 0.3, false), l = r > 0.1 ? 0.62 : 0.8;
        b.blob(r, r, l, 0x5b5f33, p.x, p.y - 0.12 - r, p.z); b.box(0.05, 0.16, 0.3, sky, p.x, p.y - 0.06, p.z); b.box(r * 3, 0.015, 0.2, 0x5b5f33, p.x, p.y - 0.12 - r, p.z + l * 0.85); b.box(0.015, r * 3, 0.2, 0x5b5f33, p.x, p.y - 0.12 - r, p.z + l * 0.85);
        b.rod(r * 1.02, 0.08, 0xd9a52a, 'z', p.x, p.y - 0.12 - r, p.z - l * 0.3);
      }
      for (const q of [-1, 1]) { b.box(0.06, 0.34, 0.3, 0x4a3c32, s * ENG + q * 0.63, podY, podZ + 1.15); b.flame(s * ENG + q * 0.65, podY, podZ + 1.36, 0.5, 0.06); }
      b.on(0); tipLight(b, s, 9.6, 0.25, 1.4);
    }
  },
};
