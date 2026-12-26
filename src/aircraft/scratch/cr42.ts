import { belly, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spat, spinner, straight } from './parts';

/**
 * Fiat CR.42 Falco (1938): 9.7 m span above and 6.5 m below, 8.25 m long. A biplane
 * born after the monoplanes had won: stiff W-shaped struts where others had wires,
 * spats, an open cockpit, and the mottled sand of the desert war.
 */
const POST = 7.0;
const SAND = '#b89c66', GREEN = '#5a6a3e', BROWN = '#7c5339', GREY = '#b4bab7', WHITE = '#ece9df', INK = '#1d1c1a';
const sand = 0xbfa36d, green = 0x66754a, grey = 0xb4bab7, white = 0xece9df;
const body = sections([
  oval(0.6, 0.56, 0.56, -0.56), oval(1.3, 0.54, 0.58, -0.6), oval(2.4, 0.48, 0.62, -0.62, 0.02, 2.2, 2.6), oval(3.3, 0.45, 0.68, -0.56, 0.05, 2, 2.8), oval(4.2, 0.37, 0.8, -0.46, 0.08, 1.8, 2.8),
  oval(5.6, 0.2, 0.5, -0.24, 0.13), oval(POST, 0.035, 0.32, 0.02, 0.17),
]);
const wing = { thick: 0.09, camber: 0.026, spars: [0.16, 0.66] };
const mottle = (r: Parameters<typeof speckle>[0], n: number, v0: number, v1: number): void => {
  r.base({ c: SAND, r: 0.65 }); speckle(r, [GREEN, GREEN, BROWN], n, 0.17, v0, v1); speckle(r, [GREEN, BROWN], n, 0.15, v0, v1);
};

export const CR42: Airframe = {
  key: 'cr42', insignia: 'italy', scale: 0.97, offset: V(0, 1.2, -2.85), body, post: POST, metal: [0.6, 1.3], girth: 1.15,
  wings: [
    { ...straight(1.62, 4.25, 4.85, 0.42, 0.36), ...wing, ribs: ribsAt(0, 4.25, 0.36), y: 1.2, le: 1.0, rise: 0.02, aileron: { x0: 2.7, x1: 4.2, chord: 0.36 }, top: { x: 3.6, f: 0.5, r: 0.5 }, sheet: 2048 },
    { ...straight(1.22, 2.8, 3.25, 0.42, 0.36), ...wing, ribs: ribsAt(0, 2.8, 0.36), y: -0.5, le: 1.6, rise: 0.05, under: { x: 2.3, f: 0.5, r: 0.44 }, sheet: 1024 },
  ],
  cockpit: { z: 3.75, half: 0.42, width: 0.28 },
  tail: {
    hingeZ: 6.5, y: 0.26, rudderY: 0.18,
    stab: [[0.03, 5.55, 1], [0.8, 5.66], [1.35, 5.92], [1.58, 6.25], [1.62, 6.488, 1], [0.03, 6.488, 1]],
    elev: [[0.05, 6.512, 1], [1.62, 6.512, 1], [1.54, 6.8], [1.2, 6.98], [0.5, 7.02], [0.12, 6.84, 1]],
    fin: [[5.7, 0.44, 1], [6.05, 0.86], [6.45, 1.18], [6.8, 1.3], [POST - 0.012, 1.32, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, -0.04, 1], [POST + 0.012, 1.32, 1], [POST + 0.28, 1.24], [POST + 0.52, 0.94], [POST + 0.6, 0.5], [POST + 0.5, 0.12], [POST + 0.22, -0.05]],
  },
  muzzles: [V(-0.2, 0.66, 0.5), V(0.2, 0.66, 0.5)],
  prop: { radius: 1.45, z: -0.08, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 42, tape: ['#a48b5a', '#a9b0ad'],
    top: (r) => mottle(r, 210, -1.75, 0.1), under: (r) => r.base({ c: GREY, r: 0.65 }),
    flank: (r) => {
      mottle(r, 130, -0.7, 0.85); belly(r, body, GREY, 0.14);
      r.rect(5.25, -2, 5.75, 2, { c: WHITE, r: 0.62 }); // the white band every Italian aircraft wore from 1940
      r.text('162', 4.62, 0.02, 0.32, INK);
      r.stain(1.5, -0.35, 1.8, 0, 0.12, '28,22,16', 0.5);
    },
    metal: (r) => { mottle(r, 60, -0.7, 0.8); belly(r, body, GREY, 0.14); r.screws(0.68, -1, 0.68, 1); r.screws(1.24, -1, 1.24, 1); },
    vert: (r) => { mottle(r, 60, 0, 1.4); r.rect(POST, -0.5, 9, 2, { c: WHITE, r: 0.62 }); r.rect(POST, 0.52, 9, 0.8, { c: '#a8301f', r: 0.62 }); }, // white rudder, for Savoy
    horiz: (r) => { mottle(r, 80, -7.1, -5.5); },
  },
  low: {
    hull: [[0.6, sand], [1.3, green], [2.4, sand], [3.3, green], [4.2, sand], [5.25, white], [5.75, sand]], belly: grey,
    wing: [sand, green], under: grey, tailplane: sand, fin: green, rudder: [white],
  },
  fit: (b) => {
    b.radial(0.54, 14, 0.42);
    b.turned([[0.4, 0.12], [0.46, 0.03], [0.53, 0], [0.6, 0.07], [0.64, 0.24], [0.64, 0.6], [0.58, 0.78]], sand);
    b.rod(0.5, 0.01, 'inside', 'z', 0, 0, 0.6);
    b.turned(spinner(0.22, 0.42, 0.06), white, 0, b.props[0]);
    b.fairing([oval(3.0, 0.1, 0.74, 0.6), oval(3.3, 0.26, 0.98, 0.6, 0.72, 2.4, 2), oval(3.42, 0.27, 1.0, 0.62, 0.72, 2.4, 2)], 'glass'); // windscreen
    b.fairing([oval(4.15, 0.18, 1.08, 0.6, 0.8), oval(4.8, 0.13, 0.86, 0.5, 0.7), oval(5.6, 0.03, 0.5, 0.4)], sand); // headrest
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      for (const f of [0.16, 0.66]) { // rigid Warren bracing: a W on each side, and hardly a wire
        const pts = [hi(0.62, f), lo(1.25, f), hi(2.0, f), lo(2.75, f), hi(3.5, f)];
        pts.slice(1).forEach((q, i) => b.strut(pts[i], q, 0.026, grey, 2.2));
      }
      b.strut(lo(2.75, 0.16), hi(3.5, 0.66), 0.018, grey, 2); b.strut(lo(1.25, 0.66), hi(2.0, 0.16), 0.018, grey, 2);
      b.strut(V(s * 0.4, 0.42, 1.5), hi(0.62, 0.16), 0.024, grey, 2.2); b.strut(V(s * 0.4, 0.5, 2.6), hi(0.62, 0.66), 0.024, grey, 2.2);
      b.strut(V(s * 0.5, -0.45, 1.6), V(s * 0.85, -1.3, 1.65), 0.09, sand, 2.4);
      spat(b, s * 0.87, -1.36, 1.7, 0.4, sand);
      b.wheel(s * 0.87, -1.46, 1.7, 0.36, 0x7a7d70);
      b.rod(0.03, 0.8, 'gun', 'z', s * 0.2, 0.64, 1.0);
      b.rod(0.05, 1.1, 0x4a3c32, 'z', s * 0.42, -0.42, 1.4); b.flame(s * 0.42, -0.42, 2.0, 0.4, 0.05);
      b.on(s); const p = b.at(0, s, 4.6, 0.3, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0);
    }
    b.fairing([oval(6.05, 0.03, -0.1, -0.24), oval(6.5, 0.09, 0, -0.36), oval(6.95, 0.03, 0.02, -0.18)], sand);
    b.wheel(0, -0.42, 6.55, 0.13, 0x7a7d70);
  },
};
