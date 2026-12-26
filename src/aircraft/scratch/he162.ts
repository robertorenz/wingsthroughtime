import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Heinkel He 162 (1945): 7.2 m span, 9.05 m long. A jet fighter designed, built and flown
 * in under 90 days, mostly of wood: the engine rides piggyback, the wingtips bend down,
 * and the seat is fired out so that the pilot can miss the intake.
 */
const POST = 7.9, Y = 0.36, TIP = 3.6, FIN = 1.42, JET = 0.98;
const GREEN = '#4b5a3c', BLUE = '#93a9b2', WHITE = '#e8e5da', RED = '#a9281f', INK = '#1d2022';
const green = 0x556544, dark = 0x445238, blue = 0x93a9b2, red = 0xa9281f, white = 0xe8e5da;
const body = sections([
  oval(0, 0.05, 0.0, -0.1), oval(0.4, 0.24, 0.2, -0.3, -0.05), oval(1.2, 0.41, 0.4, -0.5, -0.04), oval(2.4, 0.5, 0.52, -0.58, 0), oval(4.2, 0.48, 0.46, -0.56, 0), oval(5.8, 0.34, 0.34, -0.36, 0.02), oval(7.0, 0.19, 0.24, -0.16, 0.05), oval(POST, 0.09, 0.18, -0.02, 0.08),
]);
const W = cranked([[0.3, 3.15], [3.1, 3.35], [TIP, 3.6]], [[0.3, 5.15], [3.1, 4.5], [TIP, 4.5]], 0.32);
/** The tips turn down like the ears of a dog. */
const bend = (x: number): number => 0.05 * x - 1.35 * Math.max(0, x - 3.1);
const duct = sections([ring(2.75, 0.33, JET), ring(3.05, 0.4, JET), ring(4.6, 0.42, JET), ring(5.8, 0.34, JET), ring(6.5, 0.26, JET)]);

export const HE162: Airframe = {
  key: 'he162', insignia: 'balken', scale: 1.22, offset: V(0, 1.0, -4.0), body, post: POST, metal: [0, 1.0], girth: 1.0, flex: true,
  wings: [{
    ...W, y: Y, bend, thick: 0.11, camber: 0.008, spars: [0.26, 0.7], taut: true,
    aileron: { x0: 1.9, x1: 3.05, chord: 0.3 }, top: { x: 2.3, f: 0.48, r: 0.36 }, under: { x: 2.3, f: 0.48, r: 0.4 }, sheet: 1024,
  }],
  cockpit: { z: 1.75, half: 0.42, width: 0.3, depth: 0.78 },
  canopy: {
    frame: green, blown: true, frames: [1.24, 1.4],
    keys: [oval(0.85, 0.15, 0.34, 0.22, 0.27, 2.7, 2), oval(1.24, 0.32, 0.68, 0.26, 0.36, 2.4, 2), oval(1.75, 0.36, 0.82, 0.32, 0.44, 2.1, 2), oval(2.3, 0.32, 0.76, 0.36, 0.48, 2, 2), oval(2.8, 0.16, 0.6, 0.42, 0.5, 2, 2)],
  },
  tail: {
    hingeZ: 8.35, y: 0.16, rudderY: 0.55, post: 8.4, twin: FIN, droop: -0.24, thick: 0.07,
    stab: sharp([0.04, 7.55], [1.4, 7.75], [1.4, 8.33], [0.04, 8.33]),
    elev: sharp([0.08, 8.36], [1.34, 8.36], [1.34, 8.72], [0.08, 8.82]),
    fin: [[7.6, 0.3, 1], [7.72, 0.9], [7.95, 1.2], [8.38, 1.24, 1], [8.38, 0.3, 1]], keel: [[7.6, 0.3, 1], [8.38, 0.3, 1], [8.38, -0.02, 1], [7.85, 0.02]],
    rudder: [[8.42, -0.02, 1], [8.42, 1.24, 1], [8.8, 1.18], [8.95, 0.9], [8.98, 0.3], [8.8, 0.02]],
  },
  side: { z: 5.6, y: 0.0, r: 0.27 },
  retract: { x: 0.72, y: -1.18, z: 4.3, r: 0.3, top: -0.35, door: blue, leg: 0.05, third: { y: -1.22, z: 1.0, r: 0.2, top: -0.35 } },
  muzzles: [V(-0.34, -0.36, 0.6), V(0.34, -0.36, 0.6)],
  paint: {
    seed: 162, tape: [GREEN, BLUE],
    top: (r) => r.base({ c: GREEN, r: 0.6 }), under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: GREEN, r: 0.6 }); belly(r, body, BLUE, 0.36); panels(r, [2.7, 4.0, 5.2, 6.8], [0.06]);
      r.fill((c) => { c.moveTo(0.2, -0.02); c.lineTo(2.5, 0.05); c.lineTo(2.2, -0.05); c.lineTo(3.2, -0.05); c.lineTo(0.9, -0.24); c.lineTo(0.2, -0.24); }, { c: RED, r: 0.55 }); // red arrow of the First Fighter Wing
      r.text('4', 3.35, 0.02, 0.36, WHITE);
    },
    metal: (r) => { r.base({ c: GREEN, r: 0.55 }); belly(r, body, BLUE, 0.36); r.rect(-1, -2, 0.22, 2, { c: RED }); r.rect(0.22, -2, 0.34, 2, { c: WHITE }); r.rect(0.34, -2, 0.46, 2, { c: INK }); }, // nose rings
    vert: (r) => { r.base({ c: GREEN, r: 0.6 }); r.text('120', 8.06, 0.62, 0.2, WHITE); }, horiz: (r) => r.base({ c: GREEN, r: 0.6 }),
  },
  low: {
    hull: [[0, red], [0.22, white], [0.34, 0x26282a], [0.46, green], [1.2, dark], [2.4, green], [4.2, dark], [5.8, green]], belly: blue, art: [{ z: [1.2, 2.4], pts: [[1.22, 0.04], [2.38, 0.04], [2.38, -0.12], [1.22, -0.18]], color: red }],
    wing: [green, dark], under: blue, tailplane: green, fin: green, rudder: [dark],
  },
  fit: (b) => {
    b.fairing([oval(2.9, 0.14, 0.66, 0.3), oval(3.5, 0.24, 0.74, 0.3), oval(5.4, 0.2, 0.74, 0.2), oval(6.6, 0.04, 0.6, 0.2)], green); // the saddle
    b.fairing([2.75, 3.05, 3.8, 4.6, 5.8, 6.5].map((z) => duct(z)), dark);
    b.rod(0.34, 0.1, 'alu', 'z', 0, JET, 2.76, 0.32); b.rod(0.28, 0.02, 'inside', 'z', 0, JET, 2.72); b.blob(0.12, 0.12, 0.26, 'alu', 0, JET, 2.72);
    b.rod(0.2, 0.4, 0x5d5a57, 'z', 0, JET, 6.62, 0.25); b.blob(0.1, 0.1, 0.3, 'steel', 0, JET, 6.85); b.glow(0, JET, 6.84, 0.16); b.flame(0, JET, 6.9, 1.2, 0.15);
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.5, 'gun', 'z', s * 0.34, -0.34, 0.95); b.box(0.09, 0.09, 0.6, 'inside', s * 0.36, -0.32, 1.25);
      b.on(s); const p = b.at(0, s, 3.0, 0.1, true); b.blob(0.04, 0.03, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0);
    }
  },
};
