import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, jetPod, oval, ring } from './parts';

/**
 * Gloster Meteor F.3 (1944): 13.1 m span, 12.6 m long. Britain's first jet
 * fighter: straight wings with an engine through the middle of each, four
 * cannon in the nose, and the tailplane halfway up the fin, out of the blast.
 */
const POST = 11.4, ENG = 2.3, Y = -0.16;
const GREY = '#7f8a92', grey = 0x7f8a92, GREEN = '#5c6b51', green = 0x5c6b51, PALE = '#b3bec2', pale = 0xb3bec2, SKY = '#b9c6ae';
const body = sections([
  ring(0, 0.06, -0.06), ring(0.4, 0.3, -0.05), oval(1.4, 0.5, 0.5, -0.6, -0.03), oval(2.8, 0.58, 0.66, -0.7, 0), oval(4.6, 0.6, 0.72, -0.7, 0), oval(6.6, 0.56, 0.66, -0.62, 0.02), oval(8.8, 0.36, 0.52, -0.36, 0.08), oval(POST, 0.08, 0.38, 0.06, 0.22),
]);
const W = cranked([[0.4, 4.2], [3.1, 4.3], [6.35, 5.1], [6.55, 5.25]], [[0.4, 7.55], [3.1, 7.45], [6.35, 6.5], [6.55, 6.35]]);

export const METEOR: Airframe = {
  key: 'meteor', insignia: 'rafB', scale: 0.88, offset: V(0, 1.2, -5.2), body, post: POST, metal: [0, 1.5], girth: 1.35, flex: true,
  wings: [{
    ...W, y: Y, rise: 0.06, thick: 0.12, camber: 0.004, spars: [0.24, 0.68], taut: true, aileron: { x0: 3.9, x1: 6.2, chord: 0.36 },
    top: { x: 5.0, f: 0.5, r: 0.56 }, under: { x: 5.0, f: 0.5, r: 0.5, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 2.95, half: 0.46, width: 0.3, depth: 0.8 },
  canopy: {
    frame: grey, frames: [2.42, 2.65, 3.3],
    keys: [oval(2.0, 0.18, 0.6, 0.42, 0.48, 2.8, 2), oval(2.42, 0.32, 0.98, 0.42, 0.5, 2.8, 2), oval(2.9, 0.36, 1.12, 0.44, 0.52, 2.3, 2), oval(3.5, 0.34, 1.08, 0.46, 0.54, 2.2, 2), oval(4.5, 0.16, 0.8, 0.54, 0.62)],
  },
  tail: {
    hingeZ: 11.3, y: 1.42, rudderY: 0.9, post: 11.5, thick: 0.1,
    stab: [[0.05, 10.2, 1], [1.4, 10.45], [2.25, 10.75], [2.4, 11.28, 1], [0.05, 11.28, 1]],
    elev: [[0.14, 11.32, 1], [2.4, 11.32, 1], [2.2, 11.68], [1.3, 11.9], [0.2, 11.95, 1]],
    fin: [[8.9, 0.5, 1], [9.9, 0.95], [10.5, 1.9], [11.0, 2.4], [11.488, 2.5, 1], [11.488, 0.06, 1]],
    rudder: [[11.512, 0.0, 1], [11.512, 2.5, 1], [11.9, 2.35], [12.25, 1.8], [12.45, 0.9], [12.3, 0.25], [11.95, -0.02]],
  },
  retract: { x: 1.4, y: -1.52, z: 5.7, r: 0.4, top: -0.4, door: pale, third: { y: -1.62, z: 1.7, r: 0.3, top: -0.5 } },
  muzzles: [V(-0.46, -0.05, 1.0), V(0.46, -0.05, 1.0)],
  side: { z: 8.35, y: 0.1, r: 0.38, kind: 'rafA1' },
  paint: {
    seed: 616, tape: [GREY, PALE],
    top: (r) => camo(r, [GREY, GREEN], 1.7, 0.7, 3), under: (r) => { r.base({ c: PALE, r: 0.6 }); panels(r, [], []); },
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.7, 0.7, 3); belly(r, body, PALE, 0.26); panels(r, [2.0, 3.9, 5.6, 7.4, 9.0, 10.2], [0.0]);
      r.rect(9.15, -1, 9.6, 1.2, { c: SKY });
      r.text('YQ', 7.35, -0.14, 0.55, '#a8342a'); r.text('B', 8.98, -0.12, 0.5, '#a8342a'); r.text('EE236', 10.05, 0.0, 0.17, '#1c1d1f');
    },
    metal: (r) => { camo(r, [GREY, GREEN], 1.7, 0.7, 3); belly(r, body, PALE, 0.26); panels(r, [0.5, 1.44], []); },
    vert: (r) => { camo(r, [GREY, GREEN], 1.4, 0.5, 3); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(10.35 + i * 0.22, 0.72, 10.57 + i * 0.22, 1.25, { c })); }, horiz: (r) => camo(r, [GREY, GREEN], 1.4, 0.5, 3),
  },
  low: { hull: [[0, grey], [1.4, green], [2.8, grey], [4.6, green], [6.6, grey], [8.0, green], [9.15, 0xb9c6ae], [9.6, grey]], belly: pale, wing: [green, grey], under: pale, tailplane: green, fin: grey, rudder: [green] },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      b.on(s);
      jetPod(b, s * ENG, Y + ENG * 0.06, 3.55, 4.6, 0.56, green);
      b.rod(0.44, 0.03, 'inside', 'z', s * ENG, Y + ENG * 0.06, 3.53); b.blob(0.17, 0.17, 0.3, 'alu', s * ENG, Y + ENG * 0.06, 3.52);
      b.on(0);
      for (const y of [-0.12, 0.12]) { b.rod(0.045, 0.6, 'gun', 'z', s * (body(1.15).w - 0.02), y - 0.05, 1.2); }
    }
    b.strut(V(0, 0.7, 5.2), V(0, 1.25, 5.35), 0.02, grey, 1.8);
    b.blob(0.1, 0.1, 0.42, green, 0, 1.42, 11.2); // bullet where fin and tailplane cross
  },
};
