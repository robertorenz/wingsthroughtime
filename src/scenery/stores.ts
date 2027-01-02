import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Built } from './built';
import type { Job } from './cavern';
import { BLOCKS, NAMES, type Mall, type Zone } from './mall';
import { makeFronts, spill, type Front } from './shops';
import { HAZE, LOOK, Skin, glassMat, indoor, marks, once, plateMat } from './surfaces';

/** What the Giant Mall looks like: its surfaces, its shop fronts, the building from outside, and the shopping bags. */

/** Red, orange, yellow, green, teal, blue, plain and black: whatever shops sell. */
const DYE = 'vec3 dye(float v){ v *= 8.0; return v < 1.0 ? vec3(0.62, 0.08, 0.05) : v < 2.0 ? vec3(0.8, 0.3, 0.07) : v < 3.0 ? vec3(0.85, 0.58, 0.13) : v < 4.0 ? vec3(0.12, 0.36, 0.14) : v < 5.0 ? vec3(0.06, 0.36, 0.34) : v < 6.0 ? vec3(0.07, 0.2, 0.46) : v < 7.0 ? vec3(0.82, 0.78, 0.68) : vec3(0.1, 0.11, 0.13); }';
const mallMat = (): THREE.ShaderMaterial => plateMat('mall', {
  more: DYE,
  looks: `else if (k == ${LOOK.marble}) { // big slabs, every fourth one dark at its corners
        vec2 q = u / 16.0, cell = floor(q), e = abs(fract(q) - 0.5) * 16.0; float line = max(seam(u.x, 16.0, 0.06), seam(u.y, 16.0, 0.06)), vein = texture2D(uGrain, u / 31.0 + hash(cell) * 3.0).b, f = fwidth(u.x + u.y) + 0.02;
        c *= 0.84 + 0.1 * hash(cell) + 0.16 * smoothstep(0.35, 0.7, vein);
        if (flat_) { float inlay = 1.0 - smoothstep(2.6, 2.6 + f, 16.0 - e.x - e.y); c = mix(c, c * vec3(0.34, 0.25, 0.19), inlay); }
        c *= 1.0 - 0.35 * line; gloss = flat_ ? 1.3 : 0.7;
      } else if (k == ${LOOK.skylight}) { // the evening sky through a roof of glass
        float bar = max(seam(u.x, 15.0, 0.5), seam(u.y, 15.0, 0.5)), rib = max(seam(u.x, 60.0, 1.6), seam(u.y, 60.0, 1.6)); vec2 cell = floor(u / 15.0);
        self = mix(vec3(0.05, 0.12, 0.2), vec3(0.16, 0.27, 0.34), texture2D(uGrain, u / 420.0).a) * (0.8 + 0.25 * hash(cell)) * (1.0 - max(bar, rib)); c = vec3(0.62, 0.6, 0.54) * max(bar, rib); gloss = 0.5;
      } else if (k == ${LOOK.concrete}) {
        float line = max(seam(u.x, 24.0, 0.08), seam(u.y, 24.0, 0.08)); c *= (0.66 + 0.36 * dirt + 0.14 * grit) * (1.0 - 0.3 * line);
        if (flat_ && vM.y > 0.5) c *= 1.0 - 0.45 * smoothstep(0.55, 0.75, texture2D(uGrain, u / 33.0).b); gloss = flat_ ? 0.5 : 0.1; h = grit * 0.06 * near;
      } else if (k == ${LOOK.paint}) { c *= 0.92 + 0.1 * dirt; gloss = 1.25; }
      else if (k == ${LOOK.stripe}) { float round_ = atan(vM.x, vM.z) / 6.28318, w = a.y > 0.7 || a.x < 0.02 || a.z < 0.02 ? fract((a.x > a.z ? vL.z : vL.x) / 6.0) : fract(round_ * 12.0), f = fwidth(w) + 0.01; f = min(f, 0.2); c = mix(c, vec3(0.9, 0.86, 0.76), smoothstep(0.5 - f, 0.5 + f, abs(w - 0.5) * 2.0)) * (0.86 + 0.16 * dirt); gloss = 0.3; }
      else if (k == ${LOOK.goods}) {
        if (flat_) { c = vec3(0.6, 0.6, 0.57); } else {
          float gap = 7.6, row = floor(u.y / gap), y = u.y - row * gap, lot = floor(u.x / 13.0 + row * 0.37), w = 1.7 + 1.9 * hash(vec2(lot, row)); vec2 cell = vec2(floor(u.x / w), row); float x = (fract(u.x / w) - 0.5) * w, v = hash(vec2(lot, row) + 3.0), high = 3.2 + 2.9 * hash(vec2(lot, row) + 7.0), fine = clamp(1.0 - fwidth(u.x) / w, 0.0, 1.0);
          if (y < 0.9) { c = vec3(0.78, 0.76, 0.7); if (y > 0.2 && y < 0.7 && fract(u.x / 4.0) < 0.3) c = vec3(0.8, 0.58, 0.14); gloss = 0.4; }
          else if (y < high + 0.9) {
            float t = (y - 0.9) / high, tin = step(0.55, hash(vec2(lot, row) + 11.0)), edge = mix(smoothstep(w * 0.5, w * 0.42, abs(x)), sqrt(max(0.0, 1.0 - pow(abs(x) / (w * 0.5), 2.0))), tin); c = dye(v) * (0.55 + 0.6 * edge);
            if (abs(t - 0.5) < 0.2) c = mix(c, dye(fract(v * 5.0 + 0.3)) * 1.1 * (0.6 + 0.5 * edge), step(0.3, hash(vec2(lot, row) + 13.0))); if (abs(t - 0.5) < 0.05 && abs(x) < w * 0.3) c = mix(c, vec3(0.9, 0.87, 0.78), 0.8); c *= 0.9 + 0.2 * mix(0.5, hash(cell), fine); gloss = 0.7;
          } else { c = vec3(0.1, 0.095, 0.09); gloss = 0.0; }
        }
      } else if (k == ${LOOK.books}) {
        if (flat_) { c = vec3(0.24, 0.13, 0.06); } else {
          float gap = 9.6, row = floor(u.y / gap), y = u.y - row * gap, bay = fract(u.x / 34.0) * 34.0, w = 1.15 + 0.5 * hash(vec2(floor(u.x / 11.0), row)); vec2 cell = vec2(floor(u.x / w), row); float x = (fract(u.x / w) - 0.5) * w, v = hash(cell), high = 5.6 + 2.6 * hash(cell + 7.0), fine = clamp(1.4 - fwidth(u.x) * 1.5 / w, 0.0, 1.0);
          if (y < 0.8 || bay < 1.3) { c = vec3(0.3, 0.16, 0.07) * (0.6 + 0.8 * texture2D(uGrain, u / vec2(30.0, 3.0)).b); gloss = 0.5; }
          else if (y < high + 0.8 && v > 0.04) { vec3 b = mix(dye(fract(v * 9.0)), vec3(0.3, 0.14, 0.07), 0.35 * hash(cell + 2.0)); c = mix(vec3(0.3, 0.2, 0.12), b, max(fine, 0.35)) * (0.5 + 0.6 * sqrt(max(0.0, 1.0 - pow(x / (w * 0.52), 2.0)))); float t = (y - 0.8) / high; if (abs(t - 0.78) < 0.035 || abs(t - 0.16) < 0.02 || (abs(t - 0.5) < 0.14 && abs(x) < 0.16)) c = mix(c, vec3(0.75, 0.52, 0.2), 0.75 * fine); gloss = 0.45; }
          else c = vec3(0.05, 0.03, 0.02);
        }
      } else if (k == ${LOOK.screen}) { // something is always on
        float v = hash(vTint.rg * 7.0 + floor(vL.y / 24.0) + floor(u.x / 26.0) * 0.37), show = floor(uTime * (0.25 + 0.3 * v) + v * 31.0), a1 = hash(vec2(show, v)), a2 = hash(vec2(show, v + 3.0)); vec2 q = u * (0.16 + 0.25 * a1) + uTime * vec2(a1 - 0.5, a2 - 0.5) * 1.2;
        vec3 one = mix(dye(a1), vTint, 0.45), two = mix(dye(a2), vec3(0.85, 0.8, 0.66), 0.3); float m = a1 < 0.33 ? smoothstep(-0.1, 0.1, sin(q.x * 2.0) * sin(q.y * 2.0)) : a1 < 0.66 ? smoothstep(0.45, 0.6, texture2D(uGrain, q * 0.14).b) : smoothstep(0.0, 0.1, sin(length(q - floor(q / 6.0 + 0.5) * 6.0) * 3.0 - uTime * 3.0));
        self = mix(one, two, m) * (0.72 + 0.16 * sin(u.y * 9.0) * near) * (0.25 + 0.75 * uPower); c = vec3(0.02); gloss = 0.8;
      } else if (k == ${LOOK.neon}) { self = vTint * 1.35 + vec3(0.22) * pow(max(dot(normalize(vN), eye), 0.0), 2.0) * max(vTint.r, max(vTint.g, vTint.b)); self *= 0.3 + 0.7 * uPower; c = vec3(0.0); }
      else if (k == ${LOOK.globe}) { float land = texture2D(uGrain, vM.xy * 0.5 + vM.z * 0.3).a; c = mix(c, vec3(0.34, 0.45, 0.17), smoothstep(0.5, 0.54, land)); c = mix(c, vec3(0.8, 0.76, 0.66), smoothstep(0.86, 0.9, abs(vM.y))); gloss = 0.9; }
      else if (k == ${LOOK.movie}) { // the countdown before the film
        vec2 q = vec2(vL.z + 2240.0, vL.y - 130.0); float r = length(q), turn = fract(uTime), ang = fract(atan(q.x, q.y) / 6.28318), f = fwidth(r) + 0.05, n = 5.0 - mod(floor(uTime), 5.0);
        float shade = ang < turn ? 0.42 : 0.72; shade = mix(shade, 0.06, (1.0 - smoothstep(0.5, 0.5 + f, abs(r - 38.0))) + (1.0 - smoothstep(0.5, 0.5 + f, abs(r - 32.0))) + (1.0 - smoothstep(0.3, 0.3 + f, min(abs(q.x), abs(q.y)))) * step(18.0, r));
        vec2 d = abs(q); float seg = 1e3; // the figure, out of seven bars
        bool top = n != 1.0 && n != 4.0, mid = n != 1.0, low = top, ul = n == 4.0 || n == 5.0, ur = n != 5.0, ll = n == 2.0, lr = n != 2.0;
        if (top) seg = min(seg, max(d.x - 9.0, abs(q.y - 14.0) - 1.8)); if (mid) seg = min(seg, max(d.x - 9.0, d.y - 1.8)); if (low) seg = min(seg, max(d.x - 9.0, abs(q.y + 14.0) - 1.8));
        if (ul) seg = min(seg, max(abs(q.x + 8.5) - 1.8, abs(q.y - 7.0) - 8.8)); if (ur) seg = min(seg, max(abs(q.x - 8.5) - 1.8, abs(q.y - 7.0) - 8.8)); if (ll) seg = min(seg, max(abs(q.x + 8.5) - 1.8, abs(q.y + 7.0) - 8.8)); if (lr) seg = min(seg, max(abs(q.x - 8.5) - 1.8, abs(q.y + 7.0) - 8.8));
        shade = mix(0.03, shade, smoothstep(0.0, 0.4, seg)); self = vec3(1.0, 0.95, 0.84) * shade * (0.9 + 0.1 * sin(uTime * 47.0)) * (0.85 + 0.3 * texture2D(uGrain, u / 23.0 + floor(uTime * 12.0) * 0.37).b) * 1.5; c = vec3(0.05);
      } else if (k == ${LOOK.shutter}) { float rib = abs(fract(vL.y / 2.2) - 0.5); c *= (0.6 + 0.5 * smoothstep(0.0, 0.35, rib)) * (0.8 + 0.3 * dirt); h = rib * 0.5 * near; gloss = 0.7; }
      else if (k == ${LOOK.brick}) { float row = floor(u.y / 2.6), x = u.x + 3.0 * mod(row, 2.0), line = max(seam(x, 6.0, 0.16), seam(u.y, 2.6, 0.16)); c *= (0.7 + 0.4 * hash(vec2(floor(x / 6.0 + 0.5), floor(u.y / 2.6 + 0.5)))) * (0.8 + 0.3 * dirt); c = mix(c, vec3(0.5, 0.46, 0.4), line * 0.8); h = -line * 0.2 * near; }
      else if (k == ${LOOK.facade}) { // panels, lit from below
        float line = max(seam(u.x, 38.0, 0.4), seam(u.y, 26.0, 0.4)); c *= (0.82 + 0.25 * dirt) * (1.0 - 0.45 * line); h = -line * 0.3 * near; self = vec3(0.5, 0.3, 0.13) * exp(-vL.y / 42.0) * uPower * 0.7 * (1.0 - float(flat_)) + vec3(0.9, 0.55, 0.2) * uPower * (1.0 - smoothstep(0.5, 0.8, abs(u.y - 196.0))) * (1.0 - float(flat_)); gloss = 0.3;
      } else if (k == ${LOOK.rink}) { // ice, with the marks of skates
        vec2 q = u / 37.0; float cut = 0.0; for (int i = 0; i < 3; i++) { float n = float(i); vec2 m = (floor(q * (1.0 + n * 0.4)) + vec2(hash(floor(q * (1.0 + n * 0.4)) + n), hash(floor(q * (1.0 + n * 0.4)) + n + 5.0))) / (1.0 + n * 0.4); cut = max(cut, 1.0 - smoothstep(0.02, 0.06 + fwidth(u.x) * 2.0, abs(length(u - m * 37.0) - 9.0 - n * 5.0))); }
        c *= 0.86 + 0.16 * dirt + 0.1 * cut * near; self = c * 0.06; gloss = 1.6;
      } else if (k == ${LOOK.mural}) { // a summer sky, painted on the wall
        float y = clamp((vL.y - 40.0) / 360.0, 0.0, 1.0), puff = texture2D(uGrain, vec2(u.x / 900.0, u.y / 330.0)).a * 0.75 + texture2D(uGrain, vec2(u.x / 260.0, u.y / 130.0)).a * 0.25, hill = 74.0 + 22.0 * sin(u.x / 61.0) + 9.0 * sin(u.x / 23.0 + 1.0), hill2 = 58.0 + 16.0 * sin(u.x / 47.0 + 2.0);
        c = mix(vec3(0.5, 0.68, 0.72), vTint, smoothstep(0.1, 0.8, y)); c = mix(c, vec3(0.9, 0.9, 0.85), 0.8 * smoothstep(0.5, 0.78, puff) * smoothstep(0.12, 0.3, y));
        c = mix(c, vec3(0.3, 0.5, 0.28), step(vL.y, hill)); c = mix(c, vec3(0.17, 0.38, 0.19), step(vL.y, hill2)); self = c * 0.1; gloss = 0.1;
      } else if (k == ${LOOK.asphalt}) { // bays marked out on both sides of the way in
        c *= 0.7 + 0.35 * grit + 0.2 * dirt; float s = -vL.z, row = abs(abs(mod(abs(vL.x) - 74.0 + 28.0, 56.0) - 28.0)), f = fwidth(vL.x) + 0.05;
        float bay = seam(s, 29.0, 0.35) * step(row, 23.0) * step(46.0, abs(vL.x)) * step(abs(vL.x), 270.0) * step(s, -44.0) * step(-470.0, s), dash = (1.0 - smoothstep(0.5, 0.5 + f, abs(vL.x))) * step(fract(s / 24.0), 0.5) * step(s, -60.0);
        c = mix(c, vec3(0.75, 0.72, 0.62), max(bay, dash) * 0.85); gloss = 0.5;
      }`,
});

/** The light between the projector and the screen. */
const beamMat = (): THREE.ShaderMaterial => once('beam', () => new THREE.ShaderMaterial({
  uniforms: indoor, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vW, vN; varying vec2 vUv; void main(){ vUv = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN; varying vec2 vUv; uniform float uTime; ${HAZE}
    void main(){ vec3 eye = normalize(cameraPosition - vW); float soft = pow(abs(dot(normalize(vN), eye)), 1.5), ray = 0.6 + 0.4 * sin(vUv.x * 90.0 + sin(uTime * 2.0) * 2.0) * sin(vUv.x * 37.0 - uTime); gl_FragColor = vec4(vec3(1.0, 0.95, 0.82) * soft * ray * 0.09, 1.0); }`,
}));

export class Stores extends Built<Mall> {
  constructor(rock: Mall, rnd: () => number) {
    super(rock, mallMat());
    this.glass = glassMat();
    this.range = 900;
    for (const q of rock.fronts) if (q.window) this.light(spill(q));
    const paint = once('bag', () => {
      const m = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x666666, shininess: 24, fog: false });
      // They shine a little in their own colour, so that one sees them from afar.
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * 0.55;'); };
      return m;
    });
    let n = 0;
    this.strew(rnd, (way) => (way === 'lot' ? 20 : way === 'arcade' ? 5 : way === 'books' || way === 'volts' ? 6 : way === 'out' ? 9 : 10), () => new THREE.Mesh(BAGS[n++ % BAGS.length], paint));
    this.plan((first) => [{ q: -1, run: () => this.outside() }, { q: -1, run: () => this.street() }, { q: first.get('cinema')! - 160, run: () => this.beam() }, ...this.fronts(first)]);
    this.addDust(rnd);
  }

  /** The shop fronts, by the room and the stretch of it. */
  private fronts(first: Map<string, number>): Job[] {
    const lots = new Map<string, Front[]>();
    for (const q of this.rock.fronts) { const key = `${q.room}/${Math.floor(q.z / 190)}/${Math.floor(q.y / 124)}`; lots.set(key, [...(lots.get(key) ?? []), q]); }
    return [...lots.values()].map((list) => ({ q: list[0].room === 'out' ? -1 : first.get(list[0].room)! - 160, run: () => { for (const m of makeFronts(list)) this.block(m, list[0].room === 'out'); } }));
  }

  /** The walls and roofs from outside, open where a room comes through. */
  private outside(): void {
    const { rock } = this, skin = new Skin(), open = (x: number, y: number, s: number): boolean => rock.rooms.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1 && s > r.s0 && s < r.s1);
    skin.lamps = this.lights('out');
    for (const [i, b] of BLOCKS.entries()) {
      const near = i === 0 || i === BLOCKS.length - 1, grid = near ? 23 : 70;
      for (const [s, n] of [[b.s0, 1], [b.s1, -1]]) {
        const xs = marks(b.x0, b.x1, [-46, 46, -193, -147], grid), ys = marks(0, b.top, [50, 62], grid);
        skin.coat('facade', i === 1 ? 0xc98a62 : 0xd9cdb4);
        for (let a = 1; a < xs.length; a++) for (let c = 1; c < ys.length; c++) {
          if (open((xs[a] + xs[a - 1]) / 2, (ys[c] + ys[c - 1]) / 2, s)) continue;
          skin.quad(skin.put(xs[a - 1], ys[c - 1], -s, 0, 0, n), skin.put(xs[a], ys[c - 1], -s, 0, 0, n), skin.put(xs[a - 1], ys[c], -s, 0, 0, n), skin.put(xs[a], ys[c], -s, 0, 0, n));
        }
      }
      for (const [x, n] of [[b.x0, -1], [b.x1, 1]]) { const ss = marks(b.s0, b.s1, [], 90), ys = marks(0, b.top, [], 90); for (let a = 1; a < ss.length; a++) for (let c = 1; c < ys.length; c++) skin.quad(skin.put(x, ys[c - 1], -ss[a - 1], n, 0, 0), skin.put(x, ys[c - 1], -ss[a], n, 0, 0), skin.put(x, ys[c], -ss[a - 1], n, 0, 0), skin.put(x, ys[c], -ss[a], n, 0, 0)); }
      skin.coat('concrete', 0x8f8b80);
      skin.quad(skin.put(b.x0, b.top, -b.s0, 0, 1, 0), skin.put(b.x1, b.top, -b.s0, 0, 1, 0), skin.put(b.x0, b.top, -b.s1, 0, 1, 0), skin.put(b.x1, b.top, -b.s1, 0, 1, 0));
    }
    this.block(skin.mesh(this.mat), true);
  }

  /** The ground: the car park in front, the road behind, and fields as far as one can see. */
  private street(): void {
    const skin = new Skin();
    skin.lamps = this.lights('out');
    skin.coat('asphalt', 0x4a4d50);
    for (const [s0, s1] of [[-1000, 0], [4660, 5600]]) {
      const xs = marks(-760, 760, [], 26), ss = marks(s0, s1, [], 26);
      const at = xs.map((x) => ss.map((s) => skin.put(x, 0, -s, 0, 1, 0)));
      for (let a = 1; a < xs.length; a++) for (let b = 1; b < ss.length; b++) skin.quad(at[a - 1][b - 1], at[a][b - 1], at[a - 1][b], at[a][b]);
    }
    skin.coat('plain', 0x2f4436);
    skin.quad(skin.put(-9000, -1.5, 9000, 0, 1, 0), skin.put(9000, -1.5, 9000, 0, 1, 0), skin.put(-9000, -1.5, -14000, 0, 1, 0), skin.put(9000, -1.5, -14000, 0, 1, 0));
    this.block(skin.mesh(this.mat), true);
  }

  private beam(): void {
    const g = new THREE.CylinderGeometry(3, 62, 300, 40, 1, true).rotateZ(-Math.PI / 2).translate(-306, 140, -2240);
    g.computeBoundingSphere();
    this.block(new THREE.Mesh(g, beamMat()));
  }
}

/** Shopping bags: paper, with a band round them and two handles. */
const BAGS = ((): THREE.BufferGeometry[] => [0xc4200f, 0x12807a, 0xe89a24, 0x2468a8, 0x3c8a44].map((color) => {
  const dyed = (g: THREE.BufferGeometry, c: number): THREE.BufferGeometry => { const k = new THREE.Color(c), n = g.getAttribute('position').count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const body = new THREE.BoxGeometry(3.9, 4.3, 1.9), p = body.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setZ(i, p.getZ(i) * 0.72); // narrower at the top
  body.computeVertexNormals();
  const handle = (z: number): THREE.BufferGeometry => dyed(new THREE.TorusGeometry(0.95, 0.15, 6, 16, Math.PI).translate(0, 2.15, z), 0xfff3dc);
  const g = mergeGeometries([dyed(body, color), dyed(new THREE.BoxGeometry(4, 1.15, 2), 0xfff3dc).translate(0, -0.2, 0), dyed(new THREE.BoxGeometry(3.3, 0.9, 1.2), 0xfff3dc).translate(0, 2.2, 0), handle(0.55), handle(-0.55)].map((q) => q.index ? q.toNonIndexed() : q))!;
  g.userData.shared = true;
  return g;
}))();
export const title = (zone: string): string => NAMES[zone as Zone];
