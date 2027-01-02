import * as THREE from 'three';
import { grain } from './cavern';
import type { Lamp } from './rooms';
import { HAZE, indoor, once } from './surfaces';

/** The shop fronts of the Giant Mall: a sign with a name, and a window that one can look into. All the names are made up. */

/** What stands in the window; the shader knows these by number. */
const GOODS = { clothes: 0, boxes: 1, food: 2, screens: 3, shoes: 4, jewels: 5, flowers: 6, shut: 7 } as const;
interface Shop { name: string; goods: keyof typeof GOODS; /** The board, the letters and the walls behind the window. */ board: string; ink: string; wall: number; /** Glowing tubes, a lit box, or raised letters. */ style: 'tube' | 'box' | 'raised'; font: string; /** A place one flies through, and not one of the ordinary shops. */ big?: boolean }

const SANS = '800 {} "Segoe UI", system-ui, sans-serif', WIDE = '900 {} "Arial Black", Impact, sans-serif', SERIF = '700 {} Georgia, "Times New Roman", serif', HAND = 'italic 700 {} "Segoe Script", "Brush Script MT", cursive', TYPE = '700 {} "Courier New", monospace', SLIM = '300 {} "Segoe UI Light", "Segoe UI", sans-serif';
const NAVY = '#16283b', INK = '#1a1c20', CREAM = '#f6efdf', RED = '#b8281c', GREEN = '#1f5c3f', TEAL = '#12706e', GOLD = '#f0bd55', ORANGE = '#e27a2c', SKY = '#2b77b4', BROWN = '#4a2d1b';
const s = (name: string, goods: Shop['goods'], style: Shop['style'], board: string, ink: string, wall: number, font: string, big = false): Shop => ({ name, goods, style, board, ink, wall, font, big });
export const SHOPS: Shop[] = [
  s('SOLE MATES', 'shoes', 'box', RED, CREAM, 0xe9dcc4, WIDE), s('Silk & Thimble', 'clothes', 'raised', CREAM, BROWN, 0xe6d3b4, HAND), s('BYTE SIZE', 'screens', 'tube', INK, '#5fe3da', 0x2b3944, TYPE), s('The Daily Crumb', 'food', 'raised', BROWN, GOLD, 0xd9b47a, SERIF),
  s('HATS OFF', 'boxes', 'box', NAVY, GOLD, 0xc9b48c, WIDE), s('Petal & Stem', 'flowers', 'raised', GREEN, CREAM, 0xdfe6d2, HAND), s('GLITZ', 'jewels', 'tube', INK, '#ffe3a0', 0x23262c, SLIM), s('COAT TALES', 'clothes', 'box', TEAL, CREAM, 0xe8e0cf, SANS),
  s('TICK TOCK', 'jewels', 'raised', NAVY, GOLD, 0x3a3126, SERIF), s('Paper Moon', 'boxes', 'raised', '#e9d9b0', NAVY, 0xe8ddc2, SERIF), s('BOUNCE', 'shoes', 'box', ORANGE, '#ffffff', 0xdfe5e8, WIDE), s('FLIP SIDE RECORDS', 'boxes', 'tube', INK, '#ff8b4a', 0x3a2c22, SANS),
  s('Sugar Rush', 'food', 'tube', '#3b1512', '#ffd35c', 0xf1ddc0, HAND), s('MITTENS INC', 'clothes', 'box', INK, '#ffffff', 0xbfcbd1, WIDE), s('LENS & CO', 'screens', 'raised', '#e9ecec', INK, 0xdfe5e6, SLIM), s('THE SOCK DRAWER', 'clothes', 'box', GOLD, INK, 0xe9dcc4, SANS),
  s('Bean There', 'food', 'raised', BROWN, CREAM, 0xb98a58, HAND), s('KITE CLUB', 'boxes', 'box', SKY, CREAM, 0xe3eaec, WIDE), s('FERN & ALSO FERN', 'flowers', 'raised', CREAM, GREEN, 0xe3e6d4, SERIF), s('CARAT PATCH', 'jewels', 'raised', '#123c3a', GOLD, 0x1c3a38, SERIF),
  s('PLUG & SOCKET', 'screens', 'tube', NAVY, '#ffd35c', 0x33414c, TYPE), s('Button Up', 'clothes', 'raised', '#dfe6e4', NAVY, 0xe9e4d6, SERIF), s('LACE PLACE', 'shoes', 'box', CREAM, RED, 0xdccbb0, SANS), s('WICK & WAX', 'boxes', 'raised', '#57281b', CREAM, 0xd2a875, SERIF),
  s('POP!', 'food', 'tube', '#571410', '#fff0d0', 0xf0d9b4, WIDE), s('FAR & AWAY', 'boxes', 'box', TEAL, GOLD, 0xdcd2b8, SANS), s('Needle & Thread', 'clothes', 'raised', NAVY, CREAM, 0xe2d6c0, HAND), s('CLOSED FOREVER', 'shut', 'box', '#8c8f8c', INK, 0x777a78, SANS),
  s('THE CHEESE WEDGE', 'food', 'box', GOLD, BROWN, 0xe9d08a, WIDE), s('SHADES', 'jewels', 'tube', INK, '#7fd6ff', 0x2c343b, SLIM), s('BIG FEET', 'shoes', 'box', GREEN, GOLD, 0xd8d0b8, WIDE), s('Prickly Pair', 'flowers', 'raised', '#d9a65a', GREEN, 0xe8cf9c, HAND),
  s('TAPE DECK', 'screens', 'tube', '#2a1a14', ORANGE, 0x473328, TYPE), s('WOOL WORKS', 'clothes', 'raised', RED, CREAM, 0xe6d6bc, SERIF), s('BRASS MONKEY', 'boxes', 'raised', INK, GOLD, 0x5a4327, SERIF), s('SCOOP', 'food', 'tube', '#0f3d4a', '#ffb9a0', 0xd9ecea, WIDE),
  s('TWO LEFT SHOES', 'shoes', 'raised', CREAM, INK, 0xd9cbb2, SERIF), s('THE RING TONE', 'jewels', 'box', TEAL, '#ffffff', 0x21393a, SANS), s('GAME OVER', 'screens', 'tube', INK, '#7fe07a', 0x1f2a24, TYPE), s('Rosehip', 'flowers', 'raised', '#a83a2e', CREAM, 0xeadfcb, HAND),
  s('SUIT YOURSELF', 'clothes', 'box', INK, GOLD, 0xb9a583, SLIM), s('POT LUCK', 'boxes', 'box', ORANGE, CREAM, 0xe6d8bc, WIDE), s('The Pickle Jar', 'food', 'raised', GREEN, CREAM, 0xd6d9a8, SERIF), s('OPEN SOON', 'shut', 'box', '#a8a08c', NAVY, 0x8a8678, SANS),
  s('PEDAL POWER', 'boxes', 'box', SKY, '#ffffff', 0xd9dfe0, SANS), s('SEA SHELLS', 'jewels', 'raised', '#cfe6e4', TEAL, 0xcfe0dc, HAND), s('KNIT WIT', 'clothes', 'tube', '#4a1812', '#ffc98a', 0xe4cfae, WIDE), s('THE LAMP POST', 'screens', 'raised', BROWN, GOLD, 0x6a4a2a, SERIF),
  s('THE GIANT MALL', 'boxes', 'tube', NAVY, '#ffcf70', 0, WIDE, true), s('TOY PLANET', 'boxes', 'box', RED, '#ffe27a', 0xe8c45a, WIDE, true), s('THE EMPORIUM', 'clothes', 'raised', INK, GOLD, 0xe2d6c0, SERIF, true), s('CHAPTER & VERSE', 'boxes', 'raised', GREEN, GOLD, 0, SERIF, true),
  s('VOLT CITY', 'screens', 'tube', '#0d2530', '#5fe3da', 0, WIDE, true), s('FOOD COURT', 'food', 'tube', '#571410', '#ffd35c', 0xe6c48a, WIDE, true), s('CINEMA', 'boxes', 'tube', '#571410', '#ffe3a0', 0, WIDE, true), s('PIXEL PALACE', 'screens', 'tube', INK, '#7fe07a', 0x24323c, TYPE, true),
  s('ICE RINK', 'boxes', 'box', '#dff0f4', SKY, 0, WIDE, true), s('PLAYLAND', 'boxes', 'tube', '#123c4a', '#ffb347', 0xbfd6dc, WIDE, true), s('FRESH MARKET', 'food', 'box', '#2f7a44', '#ffffff', 0xe2e6cc, SANS, true), s('WELCOME', 'boxes', 'raised', CREAM, TEAL, 0, SERIF, true), s('WAY OUT', 'boxes', 'box', '#1c6b3c', '#ffffff', 0, SANS, true),
];
// What was called for by its plain name.
const ALIKE: Record<string, string> = { 'SILK & THIMBLE': 'Silk & Thimble' };
export const shopOf = (name: string): number => { const i = SHOPS.findIndex((q) => q.name === (ALIKE[name] ?? name)); if (i < 0) throw new Error(`no such shop: ${name}`); return i; };
export const COMMON = SHOPS.filter((q) => !q.big).length;

/** One of them in its place: the middle of its foot, the way it looks, how wide and high, and whether it has a window or only the name. */
export interface Front { x: number; y: number; z: number; nx: number; nz: number; w: number; h: number; shop: number; room: string; window: boolean }

const COLS = 4, ROWS = 16, CW = 512, CH = 128;
/** All the signs on one sheet. */
function sheet(): THREE.Texture {
  const c = Object.assign(document.createElement('canvas'), { width: COLS * CW, height: ROWS * CH }), g = c.getContext('2d')!;
  SHOPS.forEach((q, i) => {
    const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
    g.save();
    g.beginPath(); g.rect(x, y, CW, CH); g.clip();
    g.fillStyle = q.board; g.fillRect(x, y, CW, CH);
    if (q.style === 'box') { const light = g.createLinearGradient(0, y, 0, y + CH); light.addColorStop(0, 'rgba(255,255,255,0.28)'); light.addColorStop(0.5, 'rgba(255,255,255,0.05)'); light.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = light; g.fillRect(x, y, CW, CH); }
    g.strokeStyle = q.style === 'tube' ? q.ink : q.style === 'raised' ? q.ink : 'rgba(255,255,255,0.55)';
    g.lineWidth = q.style === 'tube' ? 5 : 3;
    if (q.style === 'tube') { g.shadowColor = q.ink; g.shadowBlur = 18; }
    g.strokeRect(x + 12, y + 12, CW - 24, CH - 24);
    let size = 78;
    do g.font = q.font.replace('{}', `${size}px`); while (g.measureText(q.name).width > CW - 62 && (size -= 3) > 20);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = x + CW / 2, ty = y + CH / 2 + 4;
    if (q.style === 'raised') { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillText(q.name, tx + 3, ty + 4); }
    g.fillStyle = q.ink;
    if (q.style === 'tube') { g.shadowBlur = 26; g.fillText(q.name, tx, ty); g.shadowBlur = 8; g.fillText(q.name, tx, ty); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.45)'; }
    g.fillText(q.name, tx, ty);
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The boards: `uv` is the place on the sheet. */
const signMat = (): THREE.ShaderMaterial => once('signs', () => new THREE.ShaderMaterial({
  uniforms: { ...indoor, uSheet: { value: sheet() } },
  vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform sampler2D uSheet; uniform float uPower; ${HAZE}
    void main(){ vec3 c = texture2D(uSheet, vUv).rgb; gl_FragColor = vec4(haze(film(c * (0.25 + 1.15 * uPower) + c * c * uPower), distance(cameraPosition, vW)), 1.0);
      #include <colorspace_fragment>
    }`,
}));

/**
 * The windows. There is nothing behind them: for every point the shader works out where the line of sight would
 * meet the floor, the walls and the goods of a small room, and paints that.
 */
const windowMat = (): THREE.ShaderMaterial => once('windows', () => (grain(), new THREE.ShaderMaterial({
  uniforms: indoor,
  vertexShader: `attribute vec2 size, shop; attribute vec3 tint; varying vec2 vUv; flat varying vec2 vSize, vShop; flat varying vec3 vN, vTint; varying vec3 vW;
    void main(){ vUv = uv; vSize = size; vShop = shop; vTint = tint; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec2 vUv; flat varying vec2 vSize, vShop; flat varying vec3 vN, vTint; varying vec3 vW; uniform float uPower, uTime; uniform sampler2D uGrain; ${HAZE}
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    // Red, orange, yellow, green, teal, blue, and plain: whatever shops sell.
    vec3 gay(float v){ v *= 8.0; return v < 1.0 ? vec3(0.62, 0.08, 0.05) : v < 2.0 ? vec3(0.8, 0.3, 0.07) : v < 3.0 ? vec3(0.85, 0.58, 0.13) : v < 4.0 ? vec3(0.12, 0.36, 0.14) : v < 5.0 ? vec3(0.06, 0.36, 0.34) : v < 6.0 ? vec3(0.07, 0.2, 0.46) : v < 7.0 ? vec3(0.82, 0.78, 0.68) : vec3(0.1, 0.11, 0.13); }
    float box(vec2 p, vec2 b){ vec2 d = abs(p) - b; return max(d.x, d.y); }
    void main(){
      vec2 p = vUv, size = vSize; float far = distance(cameraPosition, vW), f = fwidth(p.x) + fwidth(p.y) + 0.02, seed = vShop.y; int kind = int(vShop.x + 0.5);
      vec3 side = cross(vec3(0.0, 1.0, 0.0), vN), ray = normalize(vW - cameraPosition), r = vec3(dot(ray, side), ray.y, max(0.02, -dot(ray, vN)));
      float deep = 17.0 + 9.0 * hash(vec2(seed, 3.0)); vec3 o;
      // The frame: a plinth, posts, a bar across, and a door in the middle of some.
      bool doors = kind != 7; float n = size.x > 70.0 ? 8.0 : 4.0, pitch = size.x / n, post = abs(fract(p.x / pitch + 0.5) - 0.5) * pitch, door = abs(p.x - size.x * 0.5);
      bool leaf = doors && door < 5.6 && p.y < 21.0;
      float frame = min(post, min(size.y - p.y, abs(p.y - 21.0))) - 0.55; if (!leaf) frame = min(frame, p.y - 2.6); else frame = min(min(abs(door - 5.6) - 0.5, door - 0.35), min(abs(p.y - 21.0), p.y) - 0.5);
      if (kind == 7) { // the shutter is down
        float rib = abs(fract(p.y / 1.5) - 0.5); o = mix(vec3(0.3, 0.31, 0.3), vTint * 0.6, 0.4) * (0.45 + 0.6 * smoothstep(0.0, 0.4, rib)) * (0.8 + 0.3 * texture2D(uGrain, p / 30.0).b) * (0.3 + 0.35 * uPower);
      } else {
        vec3 q = vec3(p, 0.0); float tx = (r.x > 0.0 ? size.x - p.x : -p.x) / (abs(r.x) < 1e-4 ? 1e-4 : r.x), ty = (r.y > 0.0 ? size.y - p.y : -p.y) / (abs(r.y) < 1e-4 ? 1e-4 : r.y), tz = deep / r.z, t = min(min(tx, ty), tz);
        q += r * t; vec3 wall = vTint, c; float lit;
        vec2 spot = (fract(vec2(q.x / 8.0, q.z / 7.0)) - 0.5) * vec2(8.0, 7.0);
        if (t == ty) { // ceiling with its lights, or floor
          if (r.y > 0.0) { c = vec3(0.6, 0.57, 0.5) + vec3(3.0, 2.5, 1.8) * (1.0 - smoothstep(0.8, 1.2, length(spot))); lit = 1.0; }
          else { float check = mod(floor(q.x / 4.0) + floor(q.z / 4.0), 2.0); c = mix(wall * 0.5, vec3(0.55, 0.48, 0.38), hash(vec2(seed, 9.0))) * (0.8 + 0.25 * check); lit = 0.9; }
        } else {
          float u = t == tz ? q.x : q.z + 3.0, v = q.y; c = wall * (0.85 + 0.15 * texture2D(uGrain, vec2(u, v) / 9.0).b); lit = 0.75 + 0.35 * v / size.y;
          if (kind == 0) { // clothes on a rail, in two rows
            float row = floor(v / 13.0), y = mod(v, 13.0); vec2 cell = vec2(floor(u / 1.5), row); float h = hash(cell + seed), len = 1.5 + 4.0 * hash(vec2(floor(u / 9.0), row + seed));
            if (row < 2.0 && v > 1.0 && y > len && y < 11.0) c = gay(hash(vec2(floor(u / 9.0), row) + seed)) * (0.65 + 0.5 * h) * (0.75 + 0.5 * abs(fract(u / 1.5) - 0.5)); else if (row < 2.0 && abs(y - 11.3) < 0.25) c = vec3(0.6);
          } else { // shelves
            float gap = kind == 5 ? 6.0 : kind == 3 ? 10.0 : 7.0, row = floor(v / gap), y = v - row * gap, w = kind == 1 ? 2.6 : kind == 4 ? 5.0 : kind == 3 ? 11.0 : 3.4; vec2 cell = vec2(floor(u / w), row); float h = hash(cell + seed * 1.7), x = (fract(u / w) - 0.5) * w;
            if (y < 0.5) c = vec3(0.5, 0.36, 0.2) * 1.2;
            else if (v < size.y - 3.0) {
              c *= 0.72 + 0.28 * smoothstep(gap, 0.5, y); vec3 dye = gay(h);
              if (kind == 1) { if (abs(x) < w * 0.43 && y < 2.4 + 3.6 * hash(cell + 5.0)) { c = dye * (abs(y - 2.0) < 0.5 ? 1.7 : 1.0); } }
              else if (kind == 2) { float d = length(vec2(x, (y - 1.9) * 1.15)); if (d < 1.45) c = mix(mix(vec3(0.62, 0.34, 0.11), dye, step(0.5, h)), vec3(1.0, 0.9, 0.7), smoothstep(0.9, 0.0, length(vec2(x + 0.4, y - 2.4)))); }
              else if (kind == 3) { float d = box(vec2(x, y - 4.6), vec2(4.7, 3.6)); if (d < 0.0) { c = vec3(0.03); if (d < -0.5) { float pic = floor(uTime * 0.6 + h * 9.0); c = mix(gay(hash(cell + pic)), gay(hash(cell + pic + 4.0)), smoothstep(-3.0, 3.0, y - 4.6 + sin(x + uTime * 2.0))) * 2.2 + 0.12; } } }
              else if (kind == 4) { vec2 a = vec2(abs(x) - 1.15, y - 1.3); float d = min(length(a * vec2(1.0, 1.0)) - 0.95, box(vec2(a.x, a.y - 1.0), vec2(0.55, 1.1))); if (d < 0.0) c = dye * 1.15; if (abs(x) < 2.1 && y < 0.95 && y > 0.5) c = vec3(0.85); }
              else if (kind == 5) { float g = length(vec2(x, y - 2.4)); if (g < 1.5) c = vec3(0.06, 0.07, 0.08); float ringd = abs(g - 0.8); c += vec3(1.5, 1.1, 0.5) * (1.0 - smoothstep(0.1, 0.25, ringd)) + vec3(2.0) * (1.0 - smoothstep(0.1, 0.4, length(vec2(x, y - 3.3)))) * (0.6 + 0.4 * sin(uTime * 3.0 + h * 40.0)); }
              else { float d = length(vec2(x, y - 3.2)) - 1.5 - 0.4 * sin(atan(y - 3.2, x) * 7.0 + h * 9.0); if (d < 0.0) c = mix(vec3(0.08, 0.26, 0.08), dye * 1.4, step(0.45, hash(floor(vec2(x, y) * 1.6) + cell))); else if (abs(x) < 0.9 && y < 2.4) c = vec3(0.5, 0.22, 0.1); }
            }
          }
        }
        // Nearer, on a low stage behind the glass: what the shop is proudest of.
        float ts = 4.5 / r.z; vec3 m = vec3(p, 0.0) + r * ts;
        if (ts < t && m.y > 0.0) {
          if (m.y < 3.0) { if (abs(m.x - size.x * 0.5) > 7.0) { c = wall * 0.7; lit = 0.9; } }
          else {
            float w = pitch, h = hash(vec2(floor(m.x / w), seed + 2.0)), x = (fract(m.x / w) - 0.5) * w, y = m.y - 3.0; vec3 dye = gay(fract(h * 7.0)); bool mid = abs(m.x - size.x * 0.5) < 7.0;
            if (!mid && kind == 0) { // dummies, dressed
              float body = max(abs(x) - mix(2.7, 1.1, smoothstep(2.0, 9.5, y)) , max(3.2 - y, y - 9.5)), top = max(abs(x) - mix(1.2, 2.3, smoothstep(9.5, 13.5, y)), max(9.4 - y, y - 14.0)), skin = min(length(vec2(x, (y - 16.6) * 0.85)) - 1.25, min(max(abs(x) - 0.5, max(13.5 - y, y - 15.6)), max(abs(abs(x) - 1.0) - 0.4, max(-y, y - 3.4))));
              if (min(body, top) < 0.0) { c = (body < 0.0 ? dye : gay(fract(h * 13.0))) * (0.8 + 0.4 * (1.0 - abs(x) / 2.8)); lit = 1.15; } else if (skin < 0.0) { c = vec3(0.72, 0.66, 0.57); lit = 1.1; }
            } else if (!mid && kind != 5) { // a pile, or a stand
              float d = kind == 2 ? max(abs(x) - 3.4 + y * 0.42, -y) : kind == 6 ? length(vec2(x, y - 5.0)) - 3.6 - 0.5 * sin(atan(y - 5.0, x) * 9.0) : kind == 3 ? box(vec2(x, y - 4.0), vec2(3.6, 3.4)) : box(vec2(x, y - 2.5), vec2(2.9 - floor(y / 2.5) * 0.8, 2.5 + 2.4 * h));
              if (d < 0.0) { c = kind == 2 ? mix(vec3(0.7, 0.42, 0.16), dye, step(0.5, fract(y / 2.2))) : kind == 6 ? mix(vec3(0.07, 0.24, 0.08), dye * 1.3, step(0.5, hash(floor(vec2(x, y) * 1.3) + h))) : kind == 3 ? (d < -0.6 ? gay(hash(vec2(floor(uTime * 0.8 + h * 5.0), h))) * 2.4 + 0.15 : vec3(0.04)) : gay(fract(h * 5.0 + floor(y / 2.5) * 0.37)); lit = 1.1; }
            } else if (!mid && abs(x) < 1.6 && y < 5.0) { c = y < 3.0 ? vec3(0.08) : vec3(1.6, 1.2, 0.55) * (1.0 - abs(length(vec2(x, y - 3.8)) - 0.8)); lit = 1.0; }
          }
        }
        o = c * lit * vec3(1.15, 1.0, 0.8) * (0.12 + 0.88 * uPower) * 0.95;
        // Glass: what stands opposite, faintly.
        o = o * 0.94 + vec3(0.5, 0.44, 0.34) * uPower * (0.02 + 0.45 * pow(1.0 - r.z, 4.0));
      }
      vec3 metal = mix(vec3(0.5, 0.35, 0.14), vec3(0.16, 0.17, 0.18), step(0.5, hash(vec2(seed, 1.0)))) * (0.35 + 0.65 * uPower);
      if (kind != 7) o = mix(metal, o, smoothstep(0.0, f, frame));
      gl_FragColor = vec4(haze(film(o), far), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** These fronts as two meshes: the windows, and the boards over them. */
export function makeFronts(list: readonly Front[]): THREE.Mesh[] {
  const make = (items: readonly Front[], board: boolean): THREE.Mesh | null => {
    if (!items.length) return null;
    const pos: number[] = [], nor: number[] = [], uv: number[] = [], size: number[] = [], shop: number[] = [], tint: number[] = [], idx: number[] = [], c = new THREE.Color();
    for (const q of items) {
      const sx = q.nz, sz = -q.nx, high = q.window ? q.w / 4.6 : q.h, top = q.h - 1, w = q.window ? (board ? q.w * 0.86 : q.w) : q.w, y0 = board ? (q.window ? top - high * 0.86 : 0) : 0, y1 = board ? (q.window ? top : q.h) : Math.max(20, q.h - high - 2.5), out = board ? 1.5 : 0.25, base = pos.length / 3, i = q.shop;
      c.setHex(SHOPS[i].wall || 0xe0d6c0);
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        pos.push(q.x + sx * (u - 0.5) * w + q.nx * out, q.y + y0 + (y1 - y0) * v, q.z + sz * (u - 0.5) * w + q.nz * out);
        nor.push(q.nx, 0, q.nz);
        if (board) uv.push(((i % COLS) + 0.008 + u * 0.984) / COLS, 1 - (Math.floor(i / COLS) + 0.98 - v * 0.96) / ROWS); else uv.push(u * w, v * (y1 - y0));
        size.push(w, y1 - y0); shop.push(GOODS[SHOPS[i].goods], (i * 7.31 + Math.abs(q.x * 0.37 + q.y * 0.11 + q.z * 0.53)) % 97); tint.push(c.r, c.g, c.b);
      }
      idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
    const g = new THREE.BufferGeometry();
    for (const [name, a, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['size', size, 2], ['shop', shop, 2], ['tint', tint, 3]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return new THREE.Mesh(g, board ? signMat() : windowMat());
  };
  return [make(list.filter((q) => q.window), false), make(list, true)].filter((m): m is THREE.Mesh => !!m);
}

/** The light that falls out of a window. */
export const spill = (q: Front): Lamp => ({ x: q.x + q.nx * 9, y: q.y + 15, z: q.z + q.nz * 9, r: 0.95, g: 0.78, b: 0.54, far: 46, room: q.room });
