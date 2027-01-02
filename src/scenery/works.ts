import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Built } from './built';
import { soft } from './cavern';
import { BLOCKS, BELL, DIAL, NAMES, type Clock, type Zone } from './clock';
import { LOOK, Skin, glassMat, marks, once, plateMat } from './surfaces';

/** What the Great Clock looks like: brass that is brushed round, blue steel, its dials, the town at night, and the keys. */

type V3 = THREE.Vector3;
const { PI, cos, sin } = Math;

/** What polished metal shows of the room around it: light from above, warm from below, and lamps. */
export const ROOM = `vec3 room_(vec3 r){ float up = r.y; vec3 c = mix(vec3(0.16, 0.085, 0.035), vec3(0.95, 0.78, 0.52), smoothstep(-0.25, 0.85, up)) * (0.55 + 0.45 * smoothstep(0.1, 0.5, abs(fract(atan(r.x, r.z) * 1.9) - 0.5) * 2.0)); return c + vec3(1.5, 1.2, 0.8) * pow(max(dot(r, normalize(vec3(0.35, 0.8, 0.45))), 0.0), 26.0) + vec3(1.1, 0.8, 0.45) * pow(max(dot(r, normalize(vec3(-0.6, 0.5, 0.6))), 0.0), 40.0); }`;
/** Polished metal, house fronts, cobbles, cloth on the wall and a painted sky; the fair has these too. */
export const METAL = `else if (k == ${LOOK.gear}) { // brushed round its middle
        float r = a.z > 0.7 ? length(vL.xy) : a.y > 0.7 ? length(vL.xz) : u.y, turn = a.z > 0.7 ? atan(vL.y, vL.x) : a.y > 0.7 ? atan(vL.z, vL.x) : 0.0, line = texture2D(uGrain, vec2(r * 0.31, turn * 0.25)).b, tone = texture2D(uGrain, u / 61.0).a;
        vec3 m = normalize(vN), rf = reflect(-eye, normalize(m + (line - 0.5) * 0.22 * vec3(1.0, 0.6, 1.0))); float rim = pow(1.0 - max(dot(m, eye), 0.0), 3.0);
        c *= (0.62 + 0.4 * tone) * (0.86 + 0.3 * line); c = mix(c, c * vec3(0.55, 0.42, 0.32), smoothstep(0.62, 0.85, tone * 0.5 + grit * 0.5) * 0.6);
        self = vTint * (room_(rf) * (0.34 + 0.5 * rim)) * (vGlow * uPower * 0.75 + uRoom * 0.9 + uSky * uOpen * 0.5) * (0.35 + 0.65 * vKind.y); gloss = 1.4; h = line * 0.05 * near;
      } else if (k == ${LOOK.spring}) { // tempered blue, with the yellow of straw at its edges
        float y = clamp((vL.y - 150.0) / 80.0, 0.0, 1.0), line = texture2D(uGrain, vec2((vL.x + vL.z) * 0.006, vL.y * 0.5)).b, edge_ = smoothstep(0.3, 0.5, abs(y - 0.5)); vec3 rf = reflect(-eye, normalize(vN + vec3(0.0, (line - 0.5) * 0.3, 0.0)));
        c = mix(vec3(0.05, 0.16, 0.3), vec3(0.52, 0.4, 0.2), edge_) * (0.7 + 0.5 * line); self = c * room_(rf) * 1.5 * (vGlow * uPower + uRoom); gloss = 1.6;
      } else if (k == ${LOOK.house}) { // a front with windows, some of them lit
        if (flat_) c = vec3(0.1, 0.09, 0.09); else { vec2 q = vec2(u.x / 9.5, u.y / 12.0), cell = floor(q), p = (fract(q) - 0.5) * vec2(9.5, 12.0); float f = fwidth(u.x + u.y) * 0.5 + 0.03, in_ = (1.0 - smoothstep(2.0, 2.0 + f, abs(p.x))) * (1.0 - smoothstep(3.2, 3.2 + f, abs(p.y))), bar = max(1.0 - smoothstep(0.16, 0.16 + f, abs(p.x)), 1.0 - smoothstep(0.16, 0.16 + f, abs(p.y - 0.8))), sill = (1.0 - smoothstep(2.7, 2.7 + f, abs(p.x))) * (1.0 - smoothstep(4.0, 4.0 + f, abs(p.y))), v = hash(cell + floor(vSeed) + floor(vTint.rg * 40.0));
          c *= 0.72 + 0.35 * dirt + 0.12 * grit; c = mix(c, vec3(0.72, 0.66, 0.54), sill * 0.7); c = mix(c, vec3(0.03, 0.045, 0.06), in_); self = mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.76, 0.42), hash(cell + 3.0)) * in_ * (1.0 - bar * 0.85) * step(0.52, v) * (0.6 + 0.7 * hash(cell + 9.0)) * (0.7 + 0.3 * smoothstep(-3.0, 3.0, p.y)); gloss = 0.3; }
      } else if (k == ${LOOK.facade}) { // ashlar, lit from the square
        float row = floor(u.y / 11.0), x = u.x + 11.0 * mod(row, 2.0), line = max(seam(x, 22.0, 0.22), seam(u.y, 11.0, 0.22)); c *= (0.6 + 0.3 * hash(vec2(floor(x / 22.0 + 0.5), row)) + 0.3 * dirt) * (1.0 - 0.5 * line); h = -line * 0.4 * near + grit * 0.08 * near; if (!flat_) self = vec3(0.5, 0.29, 0.12) * vTint * (exp(-vL.y / 60.0) + 0.16) * 0.8;
      } else if (k == ${LOOK.asphalt}) { // cobbles, wet from the evening
        vec2 q = u / 2.6; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 p = fract(q) - 0.5; float r = length(p * vec2(1.0, 1.1)), fine = clamp(1.3 - fwidth(u.x + u.y) / 1.6, 0.0, 1.0); c *= (0.6 + 0.5 * mix(0.5, hash(floor(q)), fine) + 0.25 * dirt) * mix(0.75, 1.0 - 0.75 * smoothstep(0.34, 0.5, r), fine); h = (1.0 - r) * 0.35 * near; gloss = 1.1;
      } else if (k == ${LOOK.velvet}) { // a pattern of leaves, in the cloth on the wall
        vec2 q = u / vec2(21.0, 30.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 p = abs(fract(q) - 0.5) * vec2(2.0, 2.0); float leaf = smoothstep(0.0, 0.06 + fwidth(u.y) * 0.1, sin(p.x * 6.0 + sin(p.y * 7.0) * 1.6) * cos(p.y * 4.6) - 0.25) * smoothstep(1.0, 0.8, p.x + p.y * 0.6);
        c *= 0.75 + 0.3 * texture2D(uGrain, vec2(u.x / 3.0, u.y / 30.0)).b; c = mix(c, c * 1.5 + vec3(0.16, 0.1, 0.03), leaf * 0.75); if (!flat_) { float rail = max(1.0 - smoothstep(2.0, 2.3, abs(mod(u.y, 92.0) - 8.0)), 0.0); c = mix(c, vec3(0.5, 0.33, 0.12), rail); } gloss = leaf * 0.5;
      } else if (k == ${LOOK.moon}) { // the sky as clockmakers paint it
        vec2 q = u / 13.0, cell = floor(q), p = fract(q) - 0.5 - (vec2(hash(cell), hash(cell + 5.0)) - 0.5) * 0.5; float r = length(p), ang = atan(p.y, p.x), star = 1.0 - smoothstep(0.05, 0.09, r * (1.0 + 0.55 * cos(ang * 5.0)) / (0.5 + hash(cell + 2.0))); c *= 0.8 + 0.3 * dirt; self = vec3(1.0, 0.75, 0.32) * star * 0.85 + c * 0.14; gloss = 0.5;
      } else if (k == ${LOOK.brick}) { float row = floor(u.y / 9.0), x = u.x + 9.0 * mod(row, 2.0), line = max(seam(x, 18.0, 0.2), seam(u.y, 9.0, 0.2)); c *= (0.68 + 0.4 * hash(vec2(floor(x / 18.0 + 0.5), row))) * (0.72 + 0.35 * dirt + 0.1 * grit); c *= 1.0 - 0.5 * line; h = -line * 0.35 * near + grit * 0.1 * near; gloss = 0.2; }
      else if (k == ${LOOK.paint} || k == ${LOOK.dial}) { c *= 0.9 + 0.12 * dirt; gloss = 1.2; }
      else if (k == ${LOOK.leafy}) { c *= 0.5 + 0.9 * grit; h = grit * 0.8 * near; }
      else if (k == ${LOOK.bark}) { float w = abs(fract(u.y / 1.9 + 0.5 * mod(floor(u.x / 2.2), 2.0)) - 0.5); c *= 0.55 + 1.1 * w; h = w * near; }`;
const clockMat = (): THREE.ShaderMaterial => plateMat('clock', { more: ROOM, looks: METAL });

/** The face of a clock: with its hands at five to twelve, or without any. */
function face(hands: boolean): THREE.Texture {
  const el = document.createElement('canvas'), c = el.getContext('2d')!, N = hands ? 512 : 2048, R = N / 2;
  el.width = el.height = N;
  c.translate(R, R); c.scale(R, R);
  const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, '#fff6de'); g.addColorStop(0.7, '#fbe9c2'); g.addColorStop(1, '#eac98c');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
  const ring = (r: number, w: number, color = '#1b2b45'): void => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); };
  ring(0.985, 0.03, '#b98a35'); ring(0.94, 0.008); ring(0.865, 0.008); ring(0.56, 0.008); ring(0.53, 0.004);
  for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * 2 * PI); c.fillStyle = '#1b2b45'; c.fillRect(i % 5 ? -0.005 : -0.014, -0.935, i % 5 ? 0.01 : 0.028, 0.068); c.restore(); }
  c.fillStyle = '#1b2b45'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 0.215px Georgia, serif';
  'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((t, i) => { c.save(); c.rotate((i / 12) * 2 * PI); c.translate(0, -0.708); c.scale(t.length > 3 ? 0.82 : 0.98, 1.22); c.fillText(t, 0, 0.01); c.restore(); });
  for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * 2 * PI); c.strokeStyle = '#b98a35'; c.lineWidth = 0.007; c.beginPath(); c.ellipse(0, -0.3, 0.075, 0.2, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(0, -0.49, 0.022, 0, 7); c.stroke(); c.restore(); }
  ring(0.1, 0.012, '#b98a35');
  if (hands) for (const [long, wide, a] of [[0.5, 0.05, -5 / 720], [0.8, 0.034, -5 / 60]]) { c.save(); c.rotate(a * 2 * PI); c.fillStyle = '#13213a'; c.beginPath(); c.moveTo(-wide, 0.14); c.lineTo(-wide * 0.5, -long * 0.7); c.lineTo(-wide * 1.4, -long * 0.78); c.lineTo(0, -long); c.lineTo(wide * 1.4, -long * 0.78); c.lineTo(wide * 0.5, -long * 0.7); c.lineTo(wide, 0.14); c.fill(); c.restore(); }
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const faceMat = (hands: boolean): THREE.MeshBasicMaterial => once(`face ${hands}`, () => new THREE.MeshBasicMaterial({ map: face(hands), fog: false, side: hands ? THREE.FrontSide : THREE.DoubleSide, color: hands ? 0xcbbb9c : 0xf2e2c0 }));
const waveMat = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec3 vN, vP; uniform float uA; void main(){ float e = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vP))), 5.0); gl_FragColor = vec4(vec3(1.0, 0.8, 0.46) * e * uA, 1.0); }',
});
const shineMat = (color: number, size: number): THREE.SpriteMaterial => once(`shine ${color} ${size}`, () => new THREE.SpriteMaterial({ map: soft(), color, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
const BALL = new THREE.SphereGeometry(1, 40, 24);
BALL.userData.shared = true;

export class Works extends Built<Clock> {
  /** The sound of the bell, as one sees it. */
  private waves: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; t: number }[] = [];

  constructor(rock: Clock, rnd: () => number) {
    super(rock, clockMat());
    this.glass = glassMat();
    this.range = 760;
    const paint = once('key', () => {
      const m = new THREE.MeshPhongMaterial({ color: 0xe8ab35, specular: 0xffe9b0, shininess: 40, fog: false });
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * 0.5;'); };
      return m;
    });
    this.strew(rnd, (way) => (way === 'square' ? 18 : way === 'out' ? 9 : way === 'cuckoo' || way === 'bells' ? 6 : 9), () => new THREE.Mesh(KEY, paint));
    this.plan((first) => [{ q: -1, run: () => this.outside() }, { q: -1, run: () => this.street() }, { q: -1, run: () => this.dial() }, { q: first.get('belfry')! - 400, run: () => this.night() }, ...rock.pieces.filter((p) => p.look === 'dial').map((p) => ({ q: 0, run: () => this.small(p) }))]);
    for (let i = 0; i < 3; i++) { const mat = waveMat(), mesh = new THREE.Mesh(BALL, mat); mesh.visible = false; mesh.renderOrder = 5; this.root.add(mesh); this.waves.push({ mesh, mat, t: 9 }); }
    this.addDust(rnd);
  }

  /** The face of a smaller clock, on both sides of its plate. */
  private small(p: { x: number; y: number; z: number; a: number; b: number; axis?: string }): void {
    for (const k of [-1, 1]) {
      const g = new THREE.CircleGeometry(p.a * 0.98, 40);
      if (p.axis === 'x') g.rotateY((k * PI) / 2).translate(p.x + k * (p.b + 0.25), p.y, p.z); else { if (k < 0) g.rotateY(PI); g.translate(p.x, p.y, p.z + k * (p.b + 0.25)); }
      g.computeBoundingSphere();
      this.block(new THREE.Mesh(g, faceMat(true)));
    }
  }
  /** The great dial with the hole for its key, lit from behind; the same from the inside. */
  private dial(): void {
    for (const s of [-3, 18.6]) {
      const shape = new THREE.Shape().absarc(0, 0, DIAL.r, 0, 2 * PI, false), hole = new THREE.Path().absarc(0, DIAL.hole - DIAL.y, 24, 0, 2 * PI, true);
      shape.holes.push(hole);
      const g = new THREE.ShapeGeometry(shape, 64), p = g.getAttribute('position'), uv = g.getAttribute('uv');
      for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / DIAL.r / 2, 0.5 + p.getY(i) / DIAL.r / 2);
      g.translate(0, DIAL.y, -s);
      g.computeBoundingSphere();
      this.block(new THREE.Mesh(g, faceMat(false)), s < 0);
    }
    const glow = new THREE.Sprite(shineMat(0xffb55a, 1));
    glow.position.set(0, DIAL.y, 24); glow.scale.setScalar(900);
    this.root.add(glow);
  }
  private night(): void {
    const moon = new THREE.Mesh(BALL, once('the moon', () => new THREE.MeshBasicMaterial({ color: 0xfff3d2, fog: false })));
    moon.position.set(-620, 1120, -7900); moon.scale.setScalar(120);
    const halo = new THREE.Sprite(shineMat(0xcfe0f2, 2));
    halo.position.copy(moon.position); halo.scale.setScalar(900);
    this.root.add(moon, halo);
  }

  /** The walls and roofs from outside, open where a room comes through. */
  private outside(): void {
    const { rock } = this, skin = new Skin(), open = (x: number, y: number, s: number): boolean => rock.rooms.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1 && s > r.s0 && s < r.s1);
    skin.lamps = this.lights('out');
    for (const b of BLOCKS) {
      for (const [s, n] of [[b.s0, 1], [b.s1, -1]]) {
        const xs = marks(b.x0, b.x1, [-23, 23, 34, 102], 34), ys = marks(0, b.top, [95, 141, 512, 594], 34);
        skin.coat('facade', 0xb7a58a);
        for (let a = 1; a < xs.length; a++) for (let c = 1; c < ys.length; c++) { if (open((xs[a] + xs[a - 1]) / 2, (ys[c] + ys[c - 1]) / 2, s)) continue; skin.quad(skin.put(xs[a - 1], ys[c - 1], -s, 0, 0, n), skin.put(xs[a], ys[c - 1], -s, 0, 0, n), skin.put(xs[a - 1], ys[c], -s, 0, 0, n), skin.put(xs[a], ys[c], -s, 0, 0, n)); }
      }
      for (const [x, n] of [[b.x0, -1], [b.x1, 1]]) { const ss = marks(b.s0, b.s1, [], 90), ys = marks(0, b.top, [], 90); for (let a = 1; a < ss.length; a++) for (let c = 1; c < ys.length; c++) skin.quad(skin.put(x, ys[c - 1], -ss[a - 1], n, 0, 0), skin.put(x, ys[c - 1], -ss[a], n, 0, 0), skin.put(x, ys[c], -ss[a - 1], n, 0, 0), skin.put(x, ys[c], -ss[a], n, 0, 0)); }
      skin.coat('facade', 0x6f6a62);
      const xs = marks(b.x0, b.x1, [], 34), ss = marks(b.s0, b.s1, [], b.s0 > 5000 ? 34 : 400);
      for (let a = 1; a < xs.length; a++) for (let c = 1; c < ss.length; c++) skin.quad(skin.put(xs[a - 1], b.top, -ss[c - 1], 0, 1, 0), skin.put(xs[a], b.top, -ss[c - 1], 0, 1, 0), skin.put(xs[a - 1], b.top, -ss[c], 0, 1, 0), skin.put(xs[a], b.top, -ss[c], 0, 1, 0));
    }
    // Mouldings on the front, and its corners.
    for (const h of [18, 394, 428]) skin.piece({ t: 'box', x: 42, y: h, z: 5, a: 386, b: h < 100 ? 18 : 5, c: 6, look: 'facade', color: 0xc9b898 });
    for (const x of [-318, 402]) for (let h = 12; h < 430; h += 24) skin.piece({ t: 'box', x, y: h, z: 4, a: 20, b: 10, c: 6, look: 'facade', color: 0xc9b898 });
    this.block(skin.mesh(this.mat), true);
  }
  private street(): void {
    const skin = new Skin(), xs = marks(-420, 420, [], 30), ss = marks(-1100, 0, [], 30);
    skin.lamps = this.lights('out');
    skin.coat('asphalt', 0x6a6762);
    const at = xs.map((x) => ss.map((s) => skin.put(x, 0, -s, 0, 1, 0)));
    for (let a = 1; a < xs.length; a++) for (let b = 1; b < ss.length; b++) skin.quad(at[a - 1][b - 1], at[a][b - 1], at[a - 1][b], at[a][b]);
    skin.coat('plain', 0x1b2733);
    skin.quad(skin.put(-9000, -1.5, 9000, 0, 1, 0), skin.put(9000, -1.5, 9000, 0, 1, 0), skin.put(-9000, -1.5, -14000, 0, 1, 0), skin.put(9000, -1.5, -14000, 0, 1, 0));
    this.block(skin.mesh(this.mat), true);
  }

  /** The bell has been struck. */
  strike(): void { const w = this.waves.reduce((a, b) => (a.t > b.t ? a : b)); w.t = 0; }
  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    for (const w of this.waves) {
      w.t += dt;
      w.mesh.visible = w.t < 2.4;
      if (!w.mesh.visible) continue;
      w.mesh.position.set(BELL.x, BELL.mouth + 20, -BELL.s);
      w.mesh.scale.setScalar(70 + w.t * 190);
      w.mat.uniforms.uA.value = 0.55 * (1 - w.t / 2.4) ** 1.5;
    }
  }
}

/** A key to wind a clock with. */
const KEY = ((): THREE.BufferGeometry => {
  const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.34, 0.34, 4.4, 12).translate(0, -1.2, 0), new THREE.CylinderGeometry(0.62, 0.62, 0.45, 14).translate(0, 0.8, 0), new THREE.CylinderGeometry(0.55, 0.55, 0.35, 14).translate(0, 0.2, 0), new THREE.BoxGeometry(1.5, 0.55, 0.4).translate(0.85, -2.5, 0), new THREE.BoxGeometry(1.15, 0.55, 0.4).translate(0.7, -3.25, 0)];
  for (let i = 0; i < 3; i++) { const a = PI / 2 + (i * 2 * PI) / 3; parts.push(new THREE.TorusGeometry(0.82, 0.25, 8, 22).translate(cos(a) * 1.0, 2.35 + sin(a) * 0.95, 0)); }
  const g = mergeGeometries(parts)!;
  g.userData.shared = true;
  return g;
})();
export const title = (zone: string): string => NAMES[zone as Zone];
