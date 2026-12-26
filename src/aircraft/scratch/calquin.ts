import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered, tipLight } from './parts';

/**
 * FMA I.Ae. 24 Calquín (1946): 16.3 m span, 12 m long. The Royal Eagle: a Mosquito in
 * outline and made of wood like one, but with two round Twin Wasps where the Merlins
 * should have been. Dark green above, pale below, and a wavy line where the two meet.
 */
const POST = 11.0, ENG = 2.55, Y = 0.05, RISE = 0.045, podY = Y + ENG * RISE - 0.12, podZ = 1.45;
const GREEN = '#414f3c', SKY = '#9fb0ae', WHITE = '#efece0', BLUE = '#74acd6';
const moss = 0x384534, green = 0x414f3c, sky = 0x9fb0ae, WINDOW = 0x93b3c0;
const body = sections([
  oval(0, 0.16, 0.0, -0.36), oval(0.25, 0.42, 0.18, -0.58, -0.18), oval(1.1, 0.58, 0.42, -0.72, -0.12), oval(2.4, 0.64, 0.7, -0.78, -0.04), oval(4.2, 0.64, 0.82, -0.76, 0.02), oval(6.4, 0.54, 0.74, -0.58, 0.08), oval(8.6, 0.34, 0.6, -0.26, 0.17), oval(POST, 0.08, 0.46, 0.1, 0.28),
]);
const W = tapered({ root: 3.6, tipChord: 1.3, tip: 8.15, last: 7.3, sweep: 0.11, round: 0.42 });

export const CALQUIN: Airframe = {
  key: 'calquin', insignia: 'argentina', scale: 0.8, offset: V(0, 1.25, -4.1), body, post: POST, metal: [0, 0.6], girth: 1.5, flex: true,
  wings: [{ ...W, le: 2.7, ribs: ribsAt(0, 7.3, 0.5), y: Y, rise: RISE, thick: 0.14, camber: 0.014, spars: [0.26, 0.7], taut: true, cuts: [ENG], aileron: { x0: 4.6, x1: 7.2, chord: 0.4 }, top: { x: 5.9, f: 0.46, r: 0.52 }, under: { x: 5.9, f: 0.46, r: 0.52 }, sheet: 2048 }],
  cockpit: { z: 2.25, half: 0.44, width: 0.42, depth: 0.8, abreast: 0.24 },
  canopy: {
    frame: green, frames: [1.7, 1.95, 2.4, 2.85],
    keys: [oval(1.25, 0.3, 0.56, 0.34, 0.42, 2.8, 2), oval(1.7, 0.5, 0.98, 0.4, 0.52, 2.6, 2), oval(2.3, 0.56, 1.16, 0.46, 0.6, 2.3, 2), oval(3.1, 0.48, 1.1, 0.6, 0.7, 2.1, 2), oval(4.0, 0.2, 0.88, 0.7, 0.76, 2, 2)],
  },
  tail: {
    hingeZ: 10.65, y: 0.42, rudderY: 0.35, thick: 0.11,
    stab: [[0.04, 9.2, 1], [2.1, 9.5], [2.75, 9.85], [2.85, 10.63, 1], [0.04, 10.63, 1]],
    elev: [[0.1, 10.67, 1], [2.85, 10.67, 1], [2.7, 11.1], [2.1, 11.3], [0.3, 11.36, 1]],
    fin: [[8.6, 0.56, 1], [9.3, 0.9], [10.0, 2.3], [10.5, 2.78], [POST - 0.015, 2.86, 1], [POST - 0.015, 0.15, 1]],
    rudder: [[POST + 0.015, 0.1, 1], [POST + 0.015, 2.86, 1], [POST + 0.42, 2.7], [POST + 0.8, 1.9], [POST + 0.96, 0.95], [POST + 0.8, 0.2]],
  },
  side: { z: 6.5, y: 0.1, r: 0.34 },
  retract: { x: ENG, y: -1.8, z: 3.1, r: 0.46, top: -0.5, door: sky, leg: 0.09, third: { y: -0.5, z: 10.2, r: 0.19, top: 0.1 } },
  muzzles: [V(-0.2, -0.42, 0), V(0.2, -0.42, 0)],
  prop: { radius: 1.62, z: podZ - 0.26, x: ENG, y: podY, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 24, tape: [GREEN, SKY],
    top: (r) => { r.base({ c: GREEN, r: 0.62 }); seams(r, [1.6, 4.2, 6.2], []); }, under: (r) => r.base({ c: SKY, r: 0.62 }),
    flank: (r) => { r.base({ c: GREEN, r: 0.62 }); r.fill((c) => { c.moveTo(-1, -3); for (let i = 0; i <= 60; i++) { const z = -0.2 + i * 0.2; c.lineTo(z, -0.36 + Math.max(0, z - 5) * 0.075 + 0.13 * Math.sin(z * 3.1)); } c.lineTo(13, -3); }, { c: SKY, r: 0.62 }); seams(r, [4.3, 7.6], []); r.text('A-72', 1.42, 0.02, 0.44, WHITE); },
    metal: (r) => { r.base({ c: '#86a8b6', r: 0.12, m: 0.2 }); for (const v of [-0.5, 0, 0.45]) r.line((c) => { c.moveTo(0, v * 0.4); c.lineTo(0.6, v); }, 0.05, { c: GREEN }); r.rect(0.28, -2, 0.34, 2, { c: GREEN }); r.rect(-1, -2, 1, -0.36, { c: SKY, r: 0.6 }); r.rect(0.54, -2, 1, 2, { c: GREEN }); },
    vert: (r) => { r.base({ c: GREEN, r: 0.62 }); [BLUE, WHITE, BLUE].forEach((c, i) => r.rect(10.1, 1.52 - i * 0.12, 10.85, 1.64 - i * 0.12, { c })); r.text('A-72', 10.65, 2.02, 0.26, WHITE); },
    horiz: (r) => r.base({ c: GREEN, r: 0.62 }),
  },
  low: { hull: [[0, WINDOW], [0.6, green], [1.1, moss], [2.4, green], [4.2, moss], [6.4, green], [8.6, moss]], belly: sky, wing: [green, moss], under: sky, tailplane: green, fin: green, rudder: [moss] },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.02, -0.34], [0.1, -0.3], [0.17, -0.14], [0.18, 0.1]], 'alu', 0, p);
    b.facets(pane(body, 0.7, 1.05, 1.5, 2.1), WINDOW);
    for (const s of [-1, 1]) for (const [x, y] of [[0.12, -0.44], [0.26, -0.38]]) b.rod(0.028, 0.6, 'gun', 'z', s * x, y - 0.04, 0.06);
    b.strut(V(0, 0.8, 4.7), V(0, 1.1, 4.7), 0.03, green, 2); b.blob(0.16, 0.09, 0.2, 'gun', 0, 1.16, 4.7); // direction finder on its stalk
    b.strut(V(0, 0.86, 3.7), V(0, 1.45, 3.75), 0.018, green, 2); b.wire(V(0, 1.44, 3.75), V(0, 2.8, 10.6));
    for (const s of [-1, 1] as const) {
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 0.92, green);
      b.fairing([oval(podZ + 1.0, 0.36, podY - 0.3, podY - 0.78), oval(podZ + 2.3, 0.48, podY, podY - 0.84), oval(podZ + 3.8, 0.36, podY, podY - 0.62), oval(podZ + 5.6, 0.05, podY, podY - 0.1)], green, s * ENG);
      b.box(0.36, 0.16, 0.6, green, s * ENG, podY + 0.68, podZ + 0.75); b.box(0.28, 0.1, 0.03, 'inside', s * ENG, podY + 0.7, podZ + 0.44);
      b.rod(0.08, 0.6, 0x4a3c32, 'z', s * ENG + 0.55, podY - 0.42, podZ + 1.3); b.flame(s * ENG + 0.55, podY - 0.42, podZ + 1.62, 0.5, 0.06);
      for (const x of [3.9, 4.3, 4.7, 5.1]) { const p = b.at(0, s, x, 0.28, false); b.rod(0.04, 1.0, 0x5d6660, 'z', p.x, p.y - 0.14, p.z); b.blob(0.065, 0.065, 0.2, 'gun', p.x, p.y - 0.14, p.z - 0.5); }
      b.on(0); tipLight(b, s, 7.9);
    }
  },
};
