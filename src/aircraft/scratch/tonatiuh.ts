import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Tonatiuh MX-1 (1980): 10 m span, 7 m long. Named after the sun god of the Aztecs and
 * built by the Mexican Navy with engineers of the Polytechnic, who had rebuilt a Super Cub
 * and thought they could do as well. After two colour photographs the player supplied:
 * a tall square cab, a low flat back, spring legs and a blue stripe with an anchor on it.
 */
const POST = 6.2, COWL = 1.05;
const WHITE = '#eef0ec', BLUE = '#1f55a5', INK = '#1b1d20', blue = 0x1f55a5, black = 0x1b1d20, white = 0xeef0ec, shade = 0xd6dad6, WINDOW = 0x2f424c;
const body = sections([
  oval(0, 0.26, 0.2, -0.36, -0.06), oval(0.1, 0.38, 0.3, -0.54, -0.06, 2.4, 2.4), oval(COWL, 0.42, 0.41, -0.65, -0.04, 2.8, 3), oval(1.18, 0.42, 0.46, -0.66, -0.04, 3, 4), oval(1.62, 0.42, 1.02, -0.68, -0.04, 3.6, 5), oval(3.5, 0.41, 0.98, -0.7, -0.04, 3.6, 5), oval(3.72, 0.38, 0.32, -0.7, -0.06, 3, 5), oval(4.1, 0.34, 0.27, -0.67, -0.08, 3, 5), oval(5.2, 0.2, 0.22, -0.46, -0.1, 3, 5), oval(POST, 0.05, 0.12, -0.27, -0.08, 4, 5),
]);
const line = (hi: number, lo: number, color: number): Stripe => ({ z0: 0.45, z1: 6.1, hi: (z) => hi - Math.max(0, z - 4) * 0.03, lo: (z) => lo + Math.max(0, z - 4) * 0.045, color });
const LINES: Stripe[] = [line(-0.03, -0.055, black), line(-0.09, -0.29, blue), line(-0.325, -0.35, black)];
const HULL: [number, number][] = [[0, white], [0.1, white], [COWL, shade], [1.18, white], [1.62, white], [3.5, shade], [3.72, white], [4.1, white], [5.2, shade]];
const band = (r: { rect: (a: number, b: number, c: number, d: number, p: { c: string; r?: number }) => void }): void => { r.rect(4.05, -9, 4.45, 2, { c: INK }); r.rect(4.1, -9, 4.4, 2, { c: BLUE, r: 0.36 }); };

export const TONATIUH: Airframe = {
  key: 'tonatiuh', insignia: 'mexico', scale: 1.03, offset: V(0, 1.25, -2.6), body, post: POST, metal: [0, COWL], girth: 1.7, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.6, 4.8, 5.0, 0.16, 0.14), y: 1.0, le: 1.5, rise: 0.035, ribs: ribsAt(0, 4.8, 0.36), thick: 0.13, camber: 0.026, spars: [0.22, 0.68], taut: true, aileron: { x0: 2.8, x1: 4.7, chord: 0.36 }, sheet: 2048 }],
  cockpit: { z: 2.3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 5.9, y: 0.0, rudderY: 0.0, thick: 0.07,
    stab: [[0.03, 5.15, 1], [1.1, 5.4], [1.45, 5.6], [1.5, 5.888, 1], [0.03, 5.888, 1]],
    elev: [[0.05, 5.912, 1], [1.5, 5.912, 1], [1.45, 6.3], [1.1, 6.4], [0.14, 6.36, 1]],
    fin: [[4.7, 0.2, 1], [5.42, 0.4], [5.66, 0.95], [5.8, 1.22], [5.95, 1.3], [POST - 0.012, 1.32, 1], [POST - 0.012, -0.1, 1]],
    rudder: [[POST + 0.012, -0.3, 1], [POST + 0.012, 1.32, 1], [POST + 0.2, 1.28], [POST + 0.31, 1.1], [POST + 0.4, -0.2, 1], [POST + 0.3, -0.3, 1]],
  },
  muzzles: [V(-1.4, 0.95, 1.5), V(1.4, 0.95, 1.5)],
  prop: { radius: 0.96, z: -0.1, blades: 2, tip: 0xeef0ec },
  paint: {
    seed: 1980, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.36 }); band(r); }, under: (r) => { r.base({ c: WHITE, r: 0.4 }); band(r); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.36 }); stripes(r, LINES);
      r.rect(COWL - 0.1, 0.36, 1.2, 3, { c: INK, r: 0.7 }); r.fill((c) => { c.moveTo(1.12, -0.42); c.lineTo(1.95, -0.6); c.lineTo(1.12, -0.68); }, { c: INK });
      r.text('TONATIUH', 1.6, 0.06, 0.12, INK); r.line((c) => c.rect(2.05, -0.55, 0.95, 1.3), 0.022, { c: 'rgba(20,24,28,0.5)' });
      r.fill((c) => { for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, q = i % 2 ? 0.07 : 0.12; c.lineTo(3.42 + q * Math.cos(a), 0.4 + q * Math.sin(a)); } }, { c: '#b5532a' }); // a small emblem by the door, drawn as a sun
      r.fill((c) => c.arc(4.95, -0.18, 0.17, 0, 7), { c: WHITE, r: 0.36 }); // and the anchor of the Navy
      r.line((c) => { c.moveTo(4.95, -0.03); c.lineTo(4.95, -0.34); c.moveTo(4.87, -0.07); c.lineTo(5.03, -0.07); c.moveTo(4.83, -0.23); c.lineTo(4.87, -0.31); c.lineTo(4.95, -0.35); c.lineTo(5.03, -0.31); c.lineTo(5.07, -0.23); }, 0.026, { c: INK });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.32 }); stripes(r, LINES); r.fill((c) => { c.moveTo(0.3, 3); c.lineTo(0.3, 0.42); c.lineTo(1.3, 0.34); c.lineTo(1.3, 3); }, { c: INK, r: 0.7 }); r.screws(COWL - 0.05, -1, COWL - 0.05, 0.3, 0.08); },
    vert: (r) => { r.base({ c: WHITE, r: 0.36 }); r.rect(4, 1.04, 8, 1.16, { c: BLUE, r: 0.36 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.36 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, blue], under: shade, tailplane: white, fin: white, rudder: [white] },
  fit: (b) => {
    b.turned([[0.01, -0.36], [0.07, -0.26], [0.13, -0.12], [0.18, 0.02], [0.19, 0.08]], white, 0, b.props[0]);
    b.facets([...pane(body, 1.2, 1.58, 0.05, 0.62), ...pane(body, 1.22, 1.6, 0.68, 1.14), ...pane(body, 1.68, 2.02, 0.76, 1.24), ...pane(body, 2.12, 2.92, 0.76, 1.3), ...pane(body, 3.52, 3.7, 0.1, 0.7)], WINDOW);
    b.facets(pane(body, 3.06, 3.26, 0.9, 1.3), WINDOW);
    b.box(0.3, 0.12, 0.03, 'inside', 0, -0.4, 0.08); b.rod(0.035, 0.3, 'steel', 'y', 0.16, -0.72, 0.95); b.rod(0.09, 0.06, 'inside', 'z', 0.1, -0.44, 0.02);
    b.strut(V(0, 1.06, 2.4), V(0, 1.55, 2.68), 0.014, white); // the aerial
    b.strut(V(0, -0.22, 6.0), V(0, -0.52, 6.36), 0.03, black, 1.8); b.wheel(0, -0.56, 6.4, 0.12, black);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.08, 0.05, 'inside', s * 0.2, 0.02, 0.03);
      b.wheel(s * 1.02, -1.38, 1.68, 0.27, white);
      b.strut(V(s * 0.34, -0.62, 1.65), V(s * 0.96, -1.36, 1.68), 0.05, white, 2.2); // one spring leg each side
      b.on(s);
      for (const f of [0.22, 0.68]) b.strut(V(s * 0.42, -0.48, 1.95 + (f > 0.5 ? 0.14 : 0)), b.at(0, s, 3.0, f, false), 0.032, white, 2.4);
      for (let i = 0; i < 7; i++) { const p = b.at(0, s, 0.9 + i * 0.6, 0.8, false); b.strut(V(p.x, p.y, p.z), V(p.x, p.y - 0.14, p.z + 0.06), 0.018, black); b.strut(V(p.x, p.y - 0.14, p.z + 0.06), V(p.x, p.y - 0.03, p.z + 0.24), 0.018, black); } // hinges hung below the wing
      b.strut(V(s * 0.04, 0.7, 5.88), V(s * 0.95, 0.03, 5.88), 0.008, 'steel');
      b.on(0); tipLight(b, s, 4.85);
    }
  },
};
