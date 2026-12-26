import { belly, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Kawasaki Ki-61 Hien (1942): 12 m span, 8.94 m long. The one Japanese fighter with a
 * long sharp nose, so that its enemies took it for a Messerschmitt: a licence-built German
 * engine, long thin wings, and the red tail of the squadron that guarded Tokyo.
 */
const POST = 8.15, LE = 2.3, Y = -0.4, TIP = 6.0;
const BARE = { c: '#bfc5c6', r: 0.34, m: 0.5 }, GREEN = '#46603f', RED = '#a9281f', YELLOW = '#d9a52a', WHITE = '#ece9df';
const bare = 0xbfc5c6, green = 0x506a48, dull = 0xaab1b3, red = 0xa9281f, white = 0xece9df;
const body = sections([
  oval(0, 0.3, 0.3, -0.38), oval(0.6, 0.38, 0.42, -0.54), oval(1.9, 0.43, 0.5, -0.6, 0, 2.2), oval(3.0, 0.44, 0.56, -0.6, 0, 2.1, 2.3), oval(4.0, 0.42, 0.66, -0.58, 0.02), oval(5.4, 0.32, 0.6, -0.42, 0.06), oval(6.9, 0.17, 0.44, -0.18, 0.12), oval(POST, 0.05, 0.36, 0.06, 0.2),
]);
const W = tapered({ root: 2.35, tipChord: 1.08, tip: TIP, last: 5.2, sweep: 0.06, round: 0.42 });
const mottle = (r: Parameters<typeof speckle>[0], n: number, v0: number, v1: number): void => { r.base(BARE); speckle(r, [GREEN], n, 0.16, v0, v1); speckle(r, [GREEN], n, 0.13, v0, v1); };

export const KI61: Airframe = {
  key: 'ki61', insignia: 'hinomaru', scale: 0.98, offset: V(0, 1.22, -3.5), body, post: POST, metal: [0, 0.9], girth: 1.15, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: 0.105, thick: 0.14, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 5.2, 0.4), taut: true, cuts: [1.6],
    aileron: { x0: 3.2, x1: 5.15, chord: 0.34 }, top: { x: 4.2, f: 0.48, r: 0.55 }, under: { x: 4.2, f: 0.48, r: 0.55 }, sheet: 2048,
  }],
  cockpit: { z: 3.95, half: 0.42, width: 0.29, depth: 0.82 },
  canopy: {
    frame: green, frames: [3.38, 3.58, 4.2, 4.55],
    keys: [oval(2.98, 0.18, 0.62, 0.46, 0.52, 2.7, 2), oval(3.38, 0.31, 0.98, 0.48, 0.56, 2.5, 2), oval(3.95, 0.34, 1.12, 0.5, 0.6, 2.2, 2), oval(4.6, 0.3, 1.04, 0.5, 0.6, 2.1, 2), oval(5.7, 0.1, 0.7, 0.5, 0.58, 2, 2)],
  },
  tail: {
    hingeZ: 7.65, y: 0.34, rudderY: 0.24,
    stab: [[0.03, 6.75, 1], [1.0, 6.9], [1.6, 7.15], [1.82, 7.4], [1.84, 7.638, 1], [0.03, 7.638, 1]],
    elev: [[0.05, 7.662, 1], [1.84, 7.662, 1], [1.72, 7.96], [1.2, 8.1], [0.5, 8.12], [0.1, 7.95, 1]],
    fin: [[6.5, 0.44, 1], [7.1, 0.78], [7.55, 1.34], [7.85, 1.56], [POST - 0.012, 1.6, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, 0.02, 1], [POST + 0.012, 1.6, 1], [POST + 0.3, 1.52], [POST + 0.64, 1.1], [POST + 0.74, 0.66], [POST + 0.62, 0.22], [POST + 0.3, 0.0]],
  },
  side: { z: 5.55, y: 0.07, r: 0.32 },
  retract: { x: 1.9, y: -1.45, z: 2.6, r: 0.34, top: -0.45, door: bare, leg: 0.055, third: { y: -0.38, z: 7.4, r: 0.13, top: 0.05 } },
  muzzles: [V(-0.17, 0.48, 0.3), V(0.17, 0.48, 0.3), V(-2.3, -0.16, 2.2), V(2.3, -0.16, 2.2)],
  prop: { radius: 1.5, z: -0.16, blades: 3, tip: 0xd9a52a },
  paint: {
    seed: 244, tape: ['#bfc5c6', '#b4bbbd'],
    top: (r, w) => { mottle(r, 230, -2.6, 0.1); r.line((c) => { for (let x = 1.2; x < 4.0; x += 0.2) c.lineTo(x, -w.lead(x) - 0.03); }, 0.13, { c: YELLOW }); }, under: (r) => r.base({ c: '#b4bbbd', r: 0.36, m: 0.5 }),
    flank: (r) => {
      mottle(r, 150, -0.7, 0.8); belly(r, body, '#b4bbbd', 0.16);
      r.rect(5.0, -2, 6.1, 2, { c: WHITE, r: 0.5 }); r.rect(6.55, -2, 9, 2, { c: RED, r: 0.5 }); // white band of home defence, then the red tail
      panels(r, [1.9, 2.8, 4.5, 6.5], [0.22]); r.stain(1.9, 0.02, 2.2, -0.04, 0.12, '28,24,20', 0.4);
    },
    metal: (r) => { mottle(r, 40, -0.6, 0.6); r.fill((c) => { c.moveTo(0, 0.5); c.lineTo(0, 0.24); c.lineTo(1.2, 0.3); c.lineTo(1.2, 0.8); }, { c: '#23292a', r: 0.75 }); panels(r, [0.86], []); },
    vert: (r) => { r.base({ c: RED, r: 0.5 }); r.text('24', 7.6, 0.72, 0.36, WHITE); }, horiz: (r) => r.base({ c: RED, r: 0.5 }),
  },
  low: {
    hull: [[0, bare], [0.9, green], [1.9, bare], [3.0, green], [4.0, bare], [5.0, white], [6.1, bare], [6.55, red]], belly: dull,
    wing: [green, bare], under: dull, tailplane: red, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.turned(spinner(0.31, 0.62, 0.16), red, 0, b.props[0]);
    exhausts(b, 0.6, 6, 0.2, (z) => 0.37 + z * 0.03, -0.06); // low down, for the engine hangs upside down
    b.fairing([oval(3.5, 0.14, -0.5, -0.68, -0.58, 2.8), oval(3.8, 0.32, -0.42, -0.98, -0.6, 3.4), oval(5.0, 0.32, -0.36, -0.92, -0.56, 3.4), oval(5.9, 0.12, -0.3, -0.46)], bare); b.box(0.54, 0.34, 0.03, 'inside', 0, -0.76, 3.68); // radiator
    b.fairing([oval(0.95, 0.03, 0.02, -0.1), oval(1.15, 0.09, 0.08, -0.14, 0), oval(1.9, 0.03, 0, -0.1)], bare, -0.42); // supercharger intake
    b.strut(V(0, 0.62, 5.1), V(0, 1.3, 5.2), 0.016, 'steel');
    b.wire(V(0, 1.28, 5.2), V(0, 1.58, 7.9));
    for (const s of [-1, 1] as const) {
      b.rod(0.025, 0.5, 'gun', 'z', s * 0.17, 0.47, 0.7);
      b.on(s);
      b.rod(0.028, 0.5, 'gun', 'z', s * 2.3, Y + 2.3 * 0.105 + 0.02, LE + 0.1);
      const p = b.at(0, s, 5.5, 0.3, true); b.blob(0.05, 0.035, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
