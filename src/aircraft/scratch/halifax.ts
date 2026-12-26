import { camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, radialPod, seams, tapered } from './parts';

/**
 * Handley Page Halifax B.III (1943): 31.75 m span, 21.36 m long. Slab sides, four
 * Hercules radials, great square fins and a clear nose. This is LV907, which
 * her crew named Friday the 13th, and which came home 128 times.
 */
const POST = 20.0, IN = 3.5, OUT = 7.5, LE = 5.55, Y = -0.1, FIN = 4.3;
const EARTH = '#86704f', GREEN = '#566a4c', NIGHT = '#2a2d33', RED = '#c23a2c', YELLOW = '#d6b03c';
const earth = 0x8a7452, green = 0x5b6f51, night = 0x2f3239, WINDOW = 0x9fbcc8;
const body = sections([
  oval(0, 0.2, 0.0, -0.44, -0.22), oval(0.35, 0.5, 0.36, -0.74, -0.18), oval(1.3, 0.74, 0.84, -1.02, -0.06), oval(2.6, 0.82, 1.14, -1.2, 0, 2.6, 3), oval(4.0, 0.84, 1.24, -1.3, 0, 3, 3.6),
  oval(12.0, 0.84, 1.26, -1.26, 0, 3, 3.4), oval(16, 0.64, 1.08, -0.72, 0.12, 2.6, 2.8), oval(POST, 0.42, 0.86, -0.2, 0.32),
]);
const W = tapered({ root: 5.0, tipChord: 2.1, tip: 15.87, last: 14.6, sweep: 0.09, round: 0.36 });
const bend = (x: number): number => 0.04 * Math.max(0, x - IN);
const engineY = (x: number): number => Y + bend(x) - 0.02;
const front = (x: number): number => LE + x * 0.09 - 2.7;

export const HALIFAX: Airframe = {
  key: 'halifax', insignia: 'rafB', scale: 0.465, offset: V(0, 1.3, -4.7), body, post: POST, metal: [0, 1.3], girth: 2.6, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.16, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 14.6, 0.9), taut: true, cuts: [IN],
    aileron: { x0: 9.6, x1: 14.4, chord: 0.72 }, top: { x: 11.6, f: 0.47, r: 1.15 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 18.6, y: 0.62, rudderY: 0.65, post: 18.75, twin: FIN, thick: 0.18,
    stab: [[0.05, 16.7, 1], [4.2, 17.0, 1], [4.25, 17.2], [4.25, 18.57, 1], [0.05, 18.57, 1]],
    elev: [[0.5, 18.63, 1], [4.1, 18.63, 1], [4.1, 19.3], [3.8, 19.45], [0.6, 19.5, 1]],
    fin: [[16.7, 0.6, 1], [16.7, 2.25], [17.0, 2.6], [18.72, 2.72, 1], [18.72, 0.6, 1]],
    keel: [[16.7, 0.6, 1], [18.72, 0.6, 1], [18.72, -1.2, 1], [17.1, -1.05], [16.72, -0.7]],
    rudder: [[18.78, -1.2, 1], [18.78, 2.72, 1], [19.75, 2.66], [20.0, 2.4], [20.05, -0.85], [19.75, -1.14]],
  },
  side: { z: 14.2, y: 0.15, r: 0.62, kind: 'rafA1' },
  retract: { x: IN, y: -2.65, z: 6.6, r: 0.8, top: -0.6, door: night, leg: 0.13, third: { y: -1.05, z: 18.0, r: 0.32, top: -0.1 } },
  muzzles: [V(0, -0.2, -0.6), V(-0.2, 1.75, 9.4), V(0.2, 1.75, 9.4)],
  prop: { radius: 1.98, z: front(IN) - 0.28, x: IN, y: engineY(IN), outer: { x: OUT, y: engineY(OUT), z: front(OUT) - 0.28 }, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 907, tape: [GREEN, NIGHT],
    top: (r) => camo(r, [EARTH, GREEN], 3.0, 0.7, 2), under: (r) => r.base({ c: NIGHT, r: 0.7 }),
    flank: (r) => {
      r.base({ c: NIGHT, r: 0.7 }); camo(r, [EARTH, GREEN], 3.0, 0.7, 2); r.rect(-1, -4, 22, 0.62, { c: NIGHT, r: 0.7 });
      seams(r, [5.6, 8.4, 12.2, 16, 18], [0.62]);
      r.text('NP', 12.2, -0.3, 1.05, RED); r.text('F', 15.6, -0.12, 0.95, RED);
      r.text('FRIDAY THE 13TH', 3.55, 0.28, 0.26, YELLOW);
      for (let i = 0; i < 40; i++) r.fill((c) => c.ellipse(2.65 + (i % 10) * 0.19, -0.08 - Math.floor(i / 10) * 0.2, 0.045, 0.075, 0, 0, 7), { c: YELLOW });
    },
    metal: (r) => {
      r.base({ c: '#86a8b6', r: 0.12, m: 0.2 });
      const bar = { c: NIGHT, r: 0.6 };
      for (const v of [-0.9, -0.5, -0.1, 0.3, 0.7, 1.1]) r.line((c) => { c.moveTo(0, v * 0.35); c.lineTo(0.35, v * 0.7); c.lineTo(1.4, v); }, 0.05, bar);
      for (const u of [0.36, 0.78]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.05, bar);
      r.rect(1.16, -3, 1.6, 3, { c: NIGHT, r: 0.65 });
    },
    vert: (r) => { camo(r, [EARTH, GREEN], 2.4, 0.6, 2); r.rect(16, -1.3, 21, -0.75, { c: YELLOW, r: 0.65 }); r.rect(16, 2.2, 21, 2.9, { c: YELLOW, r: 0.65 }); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(17.2 + i * 0.36, 0.95, 17.56 + i * 0.36, 1.85, { c })); },
    horiz: (r) => camo(r, [EARTH, GREEN], 2.4, 0.6, 2),
  },
  low: {
    hull: [[0, 0x93b3c0], [0.35, 0x86a8b6], [1.3, green], [2.6, earth], [5.6, green], [9, earth], [12, green], [16, earth]], belly: night,
    wing: [green, earth], under: night, tailplane: green, fin: earth, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.02, -0.34], [0.15, -0.28], [0.22, -0.1], [0.24, 0.1]], night, 0, p);
    b.rod(0.035, 0.9, 'gun', 'z', 0, -0.2, -0.35);
    b.fairing([ // cockpit
      oval(2.4, 0.4, 1.2, 0.85, 1.0, 3, 2), oval(2.95, 0.54, 1.74, 0.85, 1.05, 3, 2), oval(4.4, 0.54, 1.78, 0.85, 1.05, 2.8, 2), oval(5.6, 0.32, 1.5, 0.9, 1.1, 2.4, 2), oval(6.2, 0.1, 1.3, 1.0, 1.1),
    ], WINDOW);
    for (const z of [2.95, 3.45, 3.95, 4.45]) { for (const s of [-1, 1]) b.strut(V(s * 0.55, 1.05, z), V(s * 0.47, 1.62, z), 0.035, green); b.strut(V(-0.47, 1.62, z), V(0.47, 1.62, z), 0.035, green); }
    b.blob(0.3, 0.22, 0.32, 'glass', 0, 1.3, 7.2);
    b.fairing([oval(9.2, 0.3, 1.34, 1.1), oval(10.0, 0.72, 1.5, 1.0, 1.2), oval(11.4, 0.2, 1.32, 1.1)], green); b.blob(0.6, 0.5, 0.64, 'glass', 0, 1.52, 10.1); // four-gun turret
    b.blob(0.56, 0.6, 0.62, 'glass', 0, 0.34, POST + 0.4);
    b.fairing([oval(11.6, 0.2, -1.1, -1.36), oval(12.4, 0.6, -1.0, -1.72, -1.3), oval(14.4, 0.6, -0.8, -1.66, -1.2), oval(15.6, 0.1, -0.75, -0.95)], 0x4a4d53); // radar blister
    b.facets([...pane(body, 6.6, 7.0, 1.2, 1.42), ...pane(body, 13.0, 13.4, 1.2, 1.42)], WINDOW);
    b.strut(V(0, 1.7, 5.4), V(0, 2.5, 5.5), 0.035, green, 2);
    for (const s of [-1, 1] as const) {
      b.wire(V(0, 2.48, 5.5), V(s * FIN, 2.7, 18.0));
      for (const y of [1.55, 1.72]) b.rod(0.04, 1.0, 'gun', 'z', s * 0.2, y, 9.35);
      for (const y of [0.2, 0.48]) b.rod(0.04, 0.9, 'gun', 'z', s * 0.28, y, POST + 1.05);
      b.on(s);
      radialPod(b, s * IN, engineY(IN), front(IN), 1.06, night); radialPod(b, s * OUT, engineY(OUT), front(OUT), 1.0, night);
      for (const [x, k] of [[IN, 1.06], [OUT, 1]]) {
        b.rod(0.1, 1.5, 0x5b4636, 'z', s * (x + 0.72 * k), engineY(x) - 0.2, front(x) + 1.8); b.flame(s * (x + 0.72 * k), engineY(x) - 0.2, front(x) + 2.6, 0.7, 0.07);
      }
      const p = b.at(0, s, 15.1, 0.2, true); b.blob(0.12, 0.08, 0.2, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
