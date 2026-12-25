import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { centreFin, coat, cranked, oval, seams, sharp } from './parts';

/**
 * Republic XF-84H "Thunderscreech" (1955): 10.2 m span, 15.7 m long. A jet
 * given a propeller whose tips never went slower than sound. The noise made
 * the ground crew sick, and could be heard forty kilometres away.
 */
const POST = 14.2;
const METAL = { c: '#c3c9cc', r: 0.28, m: 0.75 }, metal = 0xbfc6c9, shade = 0xabb3b7, navy = 0x1d2f55, red = 0xb5271e;
const body = sections([oval(0.7, 0.44, 0.44, -0.44), oval(1.4, 0.58, 0.6, -0.66), oval(3.2, 0.7, 0.8, -0.84), oval(5.4, 0.76, 0.96, -0.9), oval(8, 0.76, 0.96, -0.88), oval(11, 0.6, 0.78, -0.62), oval(POST, 0.38, 0.52, -0.3)]);
const W = cranked([[0.6, 5.4], [1.3, 6.4], [4.95, 9.5], [5.09, 9.75]], [[0.6, 9.3], [1.3, 9.4], [4.95, 11.2], [5.09, 11.15]], 0.42);

export const XF84H: Airframe = {
  key: 'xf84h', insignia: 'star47', scale: 0.8, offset: V(0, 1.3, -6.3), body, post: POST, metal: [0.7, 1.4], girth: 1.65, flex: true, modern: true,
  wings: [{ ...W, y: 0.0, rise: -0.05, thick: 0.08, camber: 0.003, spars: [0.2, 0.7], taut: true, split: true, aileron: { x0: 2.9, x1: 4.7, chord: 0.42 }, top: { x: 3.2, f: 0.5, r: 0.52 }, under: { x: 3.2, f: 0.5, r: 0.52 }, sheet: 2048 }],
  cockpit: { z: 4.5, half: 0.42, width: 0.28, depth: 0.7 },
  canopy: { frame: metal, blown: true, frames: [4.0, 5.0], keys: [oval(3.2, 0.16, 0.86, 0.74, 0.76), oval(4.0, 0.33, 1.44, 0.78, 0.9), oval(4.7, 0.36, 1.58, 0.82, 0.95), oval(5.5, 0.3, 1.46, 0.86, 0.98), oval(6.6, 0.1, 1.08, 0.94, 0.98)] },
  tail: {
    hingeZ: 15.0, y: 3.1, rudderY: 0.6, post: 14.2, rake: 0.42, thick: 0.12,
    elev: sharp([0.05, 14.0], [1.95, 15.3], [1.95, 15.9], [0.05, 15.7]), fin: sharp([10.6, 0.7], [12.0, 1.1], [14.0, 3.1], [15.25, 3.1], [14.15, 0.4]), rudder: sharp([14.24, 0.62], [15.3, 3.0], [15.75, 3.0], [15.1, 0.62]),
  },
  retract: { x: 1.9, y: -2.0, z: 8.7, r: 0.34, top: -0.1, door: metal, leg: 0.07, third: { y: -2.0, z: 2.6, r: 0.28, top: -0.7 } },
  muzzles: [V(-0.5, 0.3, 0.6), V(0.5, 0.3, 0.6)],
  prop: { radius: 1.83, z: 0.35 , blades: 3, tip: 0xb5271e },
  side: { z: 9.4, y: 0.12, r: 0.36 },
  paint: {
    seed: 84, tape: ['#c3c9cc', '#c3c9cc'], top: (r, _w, side) => { r.base(METAL); seams(r, [2, 3.9], []); if (side > 0) r.text('USAF', 3.5, -4.4, 0.6, '#1d2f55'); }, under: (r, _w, side) => { r.base(METAL); if (side < 0) r.text('USAF', 3.5, -4.4, 0.6, '#1d2f55'); },
    flank: (r) => { r.base(METAL); seams(r, [3, 5.2, 7.4, 10.4, 12.4], [0]); r.text('U.S. AIR FORCE', 6.4, 0.42, 0.36, '#1d2f55'); r.text('FS-059', 2.6, -0.1, 0.4, '#1d2f55'); r.rect(12.7, -3, 13.1, 3, { c: '#b5271e', r: 0.35 }); },
    metal: (r) => r.base(METAL), vert: (r) => { r.base(METAL); r.text('17059', 13.9, 1.65, 0.36, '#1d2f55'); }, horiz: coat('#c3c9cc', 0.3, 0.7),
  },
  low: { hull: [[0.7, metal], [1.4, shade], [3.2, metal], [5.4, shade], [8, metal], [11, shade], [12.7, red], [13.1, metal]], wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [shade] },
  fit: (b) => {
    b.turned([[0.02, -1.0], [0.18, -0.72], [0.34, -0.3], [0.42, 0.1], [0.44, 0.36]], navy, 0, b.props[0]);
    b.onProp(() => { for (let i = 0; i < 3; i++) { const a = (i * 2 * Math.PI) / 3, at = (r: number): ReturnType<typeof V> => V(-r * Math.sin(a), r * Math.cos(a), 0); b.strut(at(0.4), at(1.66), 0.05, 'gun', 4.6); b.strut(at(1.66), at(1.83), 0.05, red, 4.6); } }); // paddle blades, square at the tip
    centreFin(b, [[5.9, 1.0], [6.9, 1.9], [7.3, 1.9], [7.5, 0.9], [5.9, 0.8]], 0.035, metal); // the vane that fought the torque
    for (const s of [-1, 1] as const) {
      const z = s < 0 ? 5.0 : 5.3; // the left intake sits further forward
      b.fairing([oval(z, 0.4, 0.32, -0.32, 0, 2.6), oval(z + 0.7, 0.42, 0.34, -0.34, 0, 2.6), oval(z + 3.6, 0.1, 0.12, -0.12)], metal, s * 1.0);
      b.box(0.6, 0.48, 0.02, 'inside', s * 1.02, 0, z - 0.005);
    }
    b.rod(0.36, 0.3, 0x5d5a57, 'z', 0, 0.1, POST + 0.1, 0.4); b.rod(0.3, 0.02, 'inside', 'z', 0, 0.1, POST + 0.26); b.flame(0, 0.1, POST + 0.27, 1.6, 0.2);
  },
};
