import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Built } from './built';
import { soft } from './cavern';
import { BLOCKS, NAMES, SHORE, heart, type Bulb, type Fair, type Sign, type Zone } from './fair';
import { LOOK, Skin, glassMat, indoor, marks, once, plateMat } from './surfaces';
import { METAL, ROOM } from './works';

/** What the Midnight Fair looks like: striped cloth, neon, a few thousand lights that run, fountains, and fireworks over it all. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { PI, cos, sin, max, min, exp } = Math;

const fairMat = (): THREE.ShaderMaterial => plateMat('fair', {
  more: ROOM,
  looks: `else if (k == ${LOOK.stripe} || k == ${LOOK.awning}) { // striped cloth, in folds; round things have their stripes round them
        bool round_ = k == ${LOOK.awning}; float q = round_ ? atan(vM.x, vM.z) * 3.8197 : (flat_ ? u.y : u.x) / 17.0, f = min(fwidth(q), 0.3), s = smoothstep(0.25 - f, 0.25 + f, abs(fract(q) - 0.5)); if (round_ && a.y > 0.985) s = 1.0;
        c = mix(vec3(0.9, 0.8, 0.62), vTint, s) * (0.78 + 0.16 * cos(q * 25.13) * near + 0.16 * dirt); self = c * (vGlow * uPower * 0.18 + 0.035); gloss = 0.1;
      } else if (k == ${LOOK.neon}) { float f = max(dot(normalize(vN), eye), 0.0); self = mix(vTint * vTint * 1.1, vTint * 1.3 + 0.14, smoothstep(0.35, 1.0, f)) * 1.2 * uPower; c *= 0.1; }
      else if (k == ${LOOK.flame}) { float n1 = texture2D(uGrain, vec2(u.x / 11.0 + u.y / 40.0, u.y / 19.0 - uTime * 0.8)).b; self = mix(vec3(1.3, 0.24, 0.03), vec3(1.7, 1.05, 0.34), smoothstep(0.3, 0.75, n1)) * 1.2; c *= 0.05; }
      else if (k == ${LOOK.wool}) { c *= 0.62 + 0.6 * grit; h = grit * 0.25 * near; gloss = 0.1; }
      else if (k == ${LOOK.tin}) { float w = abs(fract((flat_ ? u.x : u.y) / 2.4) - 0.5); c *= 0.7 + 0.6 * w; h = w * 0.5 * near; gloss = 0.6; }
      else if (k == ${LOOK.lake}) { // what shines on the water comes back in streaks
        vec2 p = vW.xz; float w1 = texture2D(uGrain, p / vec2(150.0, 31.0) + vec2(0.0, uTime * 0.021)).b, w2 = texture2D(uGrain, p / vec2(83.0, 17.0) - vec2(uTime * 0.012, uTime * 0.02)).b, w3 = texture2D(uGrain, p / vec2(23.0, 7.0) + uTime * 0.03).b, wave = w1 * 0.5 + w2 * 0.35 + w3 * 0.15 * near; float fold = 1.0 - min(1.0, abs(w1 + w2 * 0.9 + w3 * 0.35 * near - 1.08) * 3.2), crest = fold * fold * fold, edge_ = pow(1.0 - max(eye.y, 0.0), 3.0);
        c = vTint * 0.35; self = vTint * 0.07 + uSky * (0.05 + 0.5 * edge_) * (0.55 + 0.9 * crest) + vGlow * uPower * (0.1 + 0.75 * crest); h = wave * 1.4 * near; gloss = 1.3;
      } else if (k == ${LOOK.mural}) { // the table of a pinball machine: a sun with rays, and rings of lights
        vec2 p = vL.xz - vec2(177.0, -5060.0); float r = length(p), an = atan(p.y, p.x), f = fwidth(r) + 0.02, ray = smoothstep(-0.06, 0.06, sin(an * 14.0)), ring = abs(fract(r / 62.0) - 0.5) * 62.0, line = 1.0 - smoothstep(0.9, 0.9 + f, abs(ring - 29.0)), dots = (1.0 - smoothstep(1.4, 1.4 + f, length(vec2(ring - 22.0, (fract(an * 11.0) - 0.5) * r / 11.0))));
        c = mix(vec3(0.03, 0.1, 0.19), vec3(0.06, 0.3, 0.34), ray); c = mix(c, vec3(0.62, 0.16, 0.08), smoothstep(40.0, 39.0, r)); c = mix(c, vec3(0.9, 0.55, 0.14), line); self = c * 0.16 + vec3(1.0, 0.72, 0.3) * (dots * (0.4 + 0.6 * step(0.5, fract(floor(r / 62.0) * 0.3 - uTime * 0.8 + floor(an * 11.0) / 5.0))) + line * 0.25) * uPower; gloss = 1.2;
      } ${METAL}`,
});

// ---------------------------------------------------------------- lights that run

const bulbMat = (): THREE.ShaderMaterial => once('bulbs', () => new THREE.ShaderMaterial({
  uniforms: { uTime: indoor.uTime, uPower: indoor.uPower, uH: { value: 540 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 tint; attribute vec2 how; varying vec3 vC; varying float vFar; uniform float uTime, uPower, uH;
    void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; float w = fract(how.x - uTime * 0.85), b = how.x < -1.5 && how.x > -2.5 ? 0.72 + 0.28 * sin(uTime * 17.0 + position.x * 3.0) * sin(uTime * 7.3 + position.y * 5.0) : how.x == -1.0 ? 1.0 : 0.34 + 0.95 * pow(abs(w * 2.0 - 1.0), 3.0);
      vC = tint * b * uPower; float px = how.y * uH * projectionMatrix[1][1] / max(-m.z, 1.0); vFar = clamp(px / 2.2, 0.0, 1.0); gl_PointSize = clamp(px, 2.2, 260.0); }`,
  fragmentShader: `varying vec3 vC; varying float vFar; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float core = 1.0 - smoothstep(0.1, 0.34, r), glow = pow(1.0 - r, 2.2); gl_FragColor = vec4((mix(vC, vec3(dot(vC, vec3(0.5))) + vC * 0.6, core) * core + vC * glow * 0.62) * vFar * vFar, 1.0);
    #include <colorspace_fragment>
  }`,
}));

// ---------------------------------------------------------------- fireworks

const SPARKS = 320;
/** Where the sparks of a shell fly to: a ball, a ring, a willow, a heart and a double ball. */
const SHELLS: readonly THREE.BufferGeometry[] = [0, 1, 2, 3, 4].map((kind) => {
  const to: number[] = [], how: number[] = [];
  for (let i = 0; i < SPARKS; i++) {
    const y = 1 - (2 * (i + 0.5)) / SPARKS, a = i * 2.39996, r = Math.sqrt(1 - y * y), k = 0.86 + ((i * 7) % 11) * 0.014;
    if (kind === 1) { const b = (i / SPARKS) * 2 * PI; if (i % 4) to.push(cos(b), sin(b) * 0.35, sin(b) * 0.94); else to.push(cos(a) * r * 0.4, y * 0.4, sin(a) * r * 0.4); } else if (kind === 3) { const [x, h] = heart(i / SPARKS); to.push(x * (i % 3 ? 1 : 0.86), h * (i % 3 ? 1 : 0.86), 0); } else { const q = kind === 4 && i % 2 ? 0.5 : 1; to.push(cos(a) * r * k * q, y * k * q + (kind === 2 ? 0.25 : 0), sin(a) * r * k * q); }
    how.push((i * 0.618) % 1, i % 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(to, 3)); g.setAttribute('how', new THREE.Float32BufferAttribute(how, 2));
  g.boundingSphere = new THREE.Sphere(V(), 400);
  g.userData.shared = true;
  return g;
});
const shellMat = (): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: { uT: { value: 9 }, uR: { value: 100 }, uFall: { value: 7 }, uC: { value: new THREE.Color() }, uD: { value: new THREE.Color() }, uH: bulbMat().uniforms.uH }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec2 how; uniform float uT, uR, uH, uFall; uniform vec3 uC, uD; varying vec3 vC;
    void main(){ vec3 p; float b, size; if (uT < 0.0) { float t = uT - how.x * 0.22; p = vec3(sin(how.x * 40.0) * 1.2 * how.x, t * (150.0 - t * 30.0), cos(how.x * 50.0) * 1.2 * how.x); b = (1.0 - how.x) * 0.7; size = 6.0; vC = vec3(1.0, 0.72, 0.36) * b; }
      else { p = position * uR * (1.0 - exp(-2.1 * uT)); p.y -= uFall * uT * uT; float life = 2.5 + how.x * 0.9, k = clamp(1.0 - uT / life, 0.0, 1.0), spark = uT > 1.3 ? 0.45 + 0.75 * step(0.5, fract(how.x * 31.0 + uT * 9.0)) : 1.0; vC = mix(vec3(1.0, 0.95, 0.8), mix(uC, uD, how.y), smoothstep(0.0, 0.16, uT)) * k * spark * 2.2 * smoothstep(-0.05, 0.3, uT); size = 15.0 * (0.4 + 0.6 * k) * clamp(uT * 2.2, 0.16, 1.0); }
      vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(size * uH * projectionMatrix[1][1] / max(-m.z, 1.0), 2.0, 90.0); }`,
  fragmentShader: `varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (pow(1.0 - r, 1.6) + 1.0 - smoothstep(0.1, 0.35, r)), 1.0);
    #include <colorspace_fragment>
  }`,
});
const SHOW: [number, number][] = [[0xff5a3c, 0xffc25a], [0x58d8c8, 0xf4fbff], [0xffc04a, 0xfff0c0], [0x6fc4ff, 0xffffff], [0x7fe08a, 0xffe27a], [0xff8a70, 0xfff0e0]];

// ---------------------------------------------------------------- water, beams of light, signs, balloons

const jetMat = (): THREE.ShaderMaterial => once('fountain', () => new THREE.ShaderMaterial({
  uniforms: { uTime: indoor.uTime, uGrain: indoor.uGrain }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute vec3 tint; varying vec2 vUv; varying vec3 vC, vN, vP; void main(){ vUv = uv; vC = tint; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec2 vUv; varying vec3 vC, vN, vP; uniform float uTime; uniform sampler2D uGrain; void main(){ float n = texture2D(uGrain, vec2(vUv.x * 1.5, vUv.y * 0.8 - uTime * 0.9)).b * 0.6 + texture2D(uGrain, vec2(vUv.x * 4.0, vUv.y * 1.9 - uTime * 1.5)).b * 0.4, face = abs(dot(normalize(vN), normalize(cameraPosition - vP))), a = smoothstep(0.4, 0.78, n) * (1.0 - smoothstep(0.35, 1.0, vUv.y)) * (0.2 + 0.8 * face * face); gl_FragColor = vec4(vC * a * 0.34, 1.0);
    #include <colorspace_fragment>
  }`,
}));
const beamMat = (): THREE.ShaderMaterial => once('searchlight', () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying vec2 vUv; varying vec3 vN, vP; void main(){ float f = pow(abs(dot(normalize(vN), normalize(cameraPosition - vP))), 2.0); gl_FragColor = vec4(vec3(0.62, 0.72, 0.8) * f * pow(1.0 - vUv.y, 1.6) * 0.2, 1.0); }',
}));
/** A beam upwards, one long. */
const BEAM = new THREE.CylinderGeometry(0.075, 0.006, 1, 24, 1, true).translate(0, 0.5, 0);
BEAM.userData.shared = true;

function signMat(s: Sign): THREE.MeshBasicMaterial {
  return once(`sign ${s.text}`, () => {
    const el = document.createElement('canvas'), c = el.getContext('2d')!, w = (el.width = 768), h = (el.height = Math.round((768 * s.h) / s.w));
    c.fillStyle = s.back; c.fillRect(0, 0, w, h);
    c.strokeStyle = s.color; c.lineWidth = h * 0.035; c.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h * 0.86);
    let size = h * 0.66;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px Rockwell, Georgia, serif`;
    size *= min(1, (w * 0.86) / (c.measureText(s.text).width || 1)); c.font = `800 ${size}px Rockwell, Georgia, serif`;
    c.shadowColor = s.color; c.shadowBlur = h * 0.16; c.fillStyle = s.color; c.fillText(s.text, w / 2, h * 0.53); c.shadowBlur = 0; c.globalAlpha = 0.5; c.fillStyle = '#ffffff'; c.fillText(s.text, w / 2, h * 0.53);
    const t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.MeshBasicMaterial({ map: t, fog: false });
  });
}
const shine = (key: string, color: number, back: number): THREE.MeshPhongMaterial => once(key, () => {
  const m = new THREE.MeshPhongMaterial({ color, specular: 0xfff0d0, shininess: 60, fog: false });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${(back / 100).toFixed(2)};`); };
  m.customProgramCacheKey = () => `shine ${back}`;
  return m;
});
const BALLOON = ((): THREE.BufferGeometry => {
  const ball = new THREE.SphereGeometry(1, 18, 14), p = ball.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 + y * 0.18 : 1; p.setXYZ(i, p.getX(i) * k, y * 1.16, p.getZ(i) * k); }
  ball.computeVertexNormals();
  const g = mergeGeometries([ball, new THREE.ConeGeometry(0.14, 0.2, 8).translate(0, -1.24, 0), new THREE.CylinderGeometry(0.012, 0.012, 2.6, 4).translate(0, -2.6, 0)])!;
  g.userData.shared = true;
  return g;
})();
/** A ticket: a card with a bite out of each corner, and a star on it. */
const TICKET = ((): THREE.BufferGeometry => {
  const a = new THREE.Shape(), w = 2.5, h = 1.35, r = 0.42;
  a.moveTo(-w + r, -h); a.lineTo(w - r, -h); a.absarc(w, -h, r, PI, PI / 2, true); a.lineTo(w, h - r); a.absarc(w, h, r, -PI / 2, -PI, true); a.lineTo(-w + r, h); a.absarc(-w, h, r, 0, -PI / 2, true); a.lineTo(-w, -h + r); a.absarc(-w, -h, r, PI / 2, 0, true);
  const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const b = PI / 2 + (i * PI) / 5, q = i % 2 ? 0.34 : 0.84; if (i) star.lineTo(cos(b) * q, sin(b) * q); else star.moveTo(cos(b) * q, sin(b) * q); }
  const mark = new THREE.ExtrudeGeometry(star, { depth: 0.66, bevelEnabled: false }).translate(0, 0, -0.33), starAt = mark.getAttribute('position').count;
  const g = mergeGeometries([new THREE.ExtrudeGeometry(a, { depth: 0.22, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -0.11), mark])!;
  const col = new THREE.Color(0xf0b040), red = new THREE.Color(0xb82a20), n = g.getAttribute('position').count, edge = n - starAt;
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => (i < edge ? col : red).toArray()).flat(), 3));
  g.userData.shared = true;
  return g;
})();
const M = new THREE.Matrix4(), C = new THREE.Color();

export class Fairground extends Built<Fair> {
  /** How bright the sky is from what has just gone off, and in which colour. */
  readonly flash = new THREE.Color();
  private shells: { mesh: THREE.Points; mat: THREE.ShaderMaterial; t: number; burst: boolean }[] = [];
  private crowd: THREE.InstancedMesh;
  private water: THREE.Mesh[] = [];
  private beams: THREE.Mesh[] = [];
  private clock = 0;
  /** Called when a shell bursts: how far away it is. */
  heard: (far: number) => void = () => undefined;

  constructor(rock: Fair, rnd: () => number) {
    super(rock, fairMat());
    this.glass = glassMat();
    this.doors = rock.rooms.filter((r) => r.s1 - r.s0 < 60 && BLOCKS.some((b) => r.s1 > b.s1 || r.s0 < b.s0 && r.s1 > b.s0)).map((r) => V((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, -r.s1));
    this.range = 820;
    const gold = shine('ticket', 0xffffff, 50);
    gold.vertexColors = true;
    this.strew(rnd, (way) => (way === 'love' || way === 'circus' ? 7 : 9), () => new THREE.Mesh(TICKET, gold));
    const q = (s: number): number => rock.steps.reduce((a, b) => (Math.abs(b.at.z + s) < Math.abs(a.at.z + s) ? b : a)).q - 900;
    this.plan(() => [
      { q: -1, run: () => this.ground() }, { q: -1, run: () => this.night() }, ...BLOCKS.map((b) => ({ q: q(b.s0), run: () => this.walls(b) })), ...[0, 1, 2, 3, 4, 5].map((i) => ({ q: -1, run: () => this.rails(i / 6, (i + 1) / 6) })),
      ...this.lots().map(([s, list]) => ({ q: s, run: () => this.glow(list) })), ...rock.signs.map((s) => ({ q: q(s.s), run: () => this.word(s) })), { q: -1, run: () => this.fountains() },
    ]);
    this.crowd = new THREE.InstancedMesh(BALLOON, shine('balloons', 0xffffff, 42), rock.balloons.length);
    this.crowd.frustumCulled = false;
    rock.balloons.forEach((b, i) => this.crowd.setColorAt(i, C.setHex(b.color)));
    this.root.add(this.crowd);
    for (let i = 0; i < 9; i++) { const mat = shellMat(), mesh = new THREE.Points(SHELLS[0], mat); mesh.visible = false; mesh.frustumCulled = false; this.root.add(mesh); this.shells.push({ mesh, mat, t: 9, burst: true }); }
    for (const [x, s] of [[-240, -30], [240, -30], [-230, 2260], [230, 2260], [-240, 5600], [250, 5600]]) { const b = new THREE.Mesh(BEAM, beamMat()); b.position.set(x, 4, -s); b.scale.setScalar(1500); b.frustumCulled = false; this.beams.push(b); this.root.add(b); }
    this.addDust(rnd);
  }

  /** From the last room before a door one sees what is outside. */
  cull(p: V3, open: number): void { super.cull(p, open > 0.02 || this.doors.some((d) => d.distanceToSquared(p) < 380 * 380) ? 1 : open); }
  private doors: V3[];

  /** The lights sorted by what they hang on and where they are, and when they are needed. */
  private lots(): [number, Bulb[]][] {
    const by = new Map<unknown, Bulb[]>();
    for (const b of this.rock.bulbs) { const k = b.of ?? `${this.rock.within(b.x, b.y, b.z)?.id ?? 'out'}/${Math.floor(b.z / 500)}`, l = by.get(k); if (l) l.push(b); else by.set(k, [b]); }
    return [...by.values()].map((l): [number, Bulb[]] => [max(-1, (l[0].of ? -l[0].of.z : -l[0].z) - 1500), l]);
  }
  private glow(list: Bulb[]): void {
    const g = new THREE.BufferGeometry(), of = list[0].of, room = of ? of.room : this.rock.within(list[0].x, list[0].y, list[0].z)?.id ?? 'out';
    g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((b) => [b.x, b.y, b.z]), 3));
    g.setAttribute('tint', new THREE.Float32BufferAttribute(list.flatMap((b) => C.setHex(b.color).toArray()), 3));
    g.setAttribute('how', new THREE.Float32BufferAttribute(list.flatMap((b) => [b.beat < 0 && b.beat !== -1 && b.beat !== -2 ? 1 + (b.beat % 1) : b.beat, b.size]), 2));
    g.computeBoundingSphere();
    const points = new THREE.Points(g, bulbMat()), ball = g.boundingSphere!;
    points.matrixAutoUpdate = false;
    points.renderOrder = 3;
    if (of) { points.matrix = of.now; points.frustumCulled = !of.pose && !of.path; }
    this.blocks.push({ mesh: points, at: of ? V(of.x, of.y, of.z) : ball.center.clone(), r: ball.radius + (of ? of.size + 300 : 900), outside: !of && room === 'out' });
    this.hull.add(points);
  }
  private word(s: Sign): void {
    const g = new THREE.PlaneGeometry(s.w, s.h).rotateY(-s.yaw).translate(s.x, s.y, -s.s);
    g.computeBoundingSphere();
    this.block(new THREE.Mesh(g, signMat(s)), this.rock.within(s.x, s.y, -s.s) === null);
  }
  /** Two rails on sleepers, over a spine. */
  private rails(from: number, to: number): void {
    const { frames } = this.rock.track, n = frames.length, a = Math.floor(from * n), b = Math.floor(to * n), skin = new Skin(), p = V(), d = V();
    const mid = frames[(a + b) >> 1].at;
    skin.lamps = this.lights('out').filter((l) => Math.hypot(l.x - mid.x, l.z - mid.z) < 700);
    for (const [u, h, r, look, color] of [[-2.3, 0.3, 0.45, 'gear', 0xc2ccd2], [2.3, 0.3, 0.45, 'gear', 0xc2ccd2], [0, -1.7, 1.05, 'steel', 0xc8322b]] as const) {
      skin.coat(look, color);
      let was: number[] = [];
      for (let i = a; i <= b; i++) {
        const f = frames[i % n], now: number[] = [];
        for (let k = 0; k <= 6; k++) { const t = (k / 6) * 2 * PI; d.copy(f.side).multiplyScalar(cos(t)).addScaledVector(f.up, sin(t)); p.copy(f.at).addScaledVector(f.side, u).addScaledVector(f.up, h).addScaledVector(d, r); now.push(skin.put(p.x, p.y, p.z, d.x, d.y, d.z)); }
        if (was.length) for (let k = 0; k < 6; k++) skin.quad(was[k], was[k + 1], now[k], now[k + 1]);
        was = now;
      }
    }
    skin.coat('planks', 0xf0dfc0);
    for (let i = a; i < b; i++) { // sleepers: a top and a bottom are enough
      const f = frames[i % n];
      for (const e of [1, -1]) { const c = [[-3.1, -0.7], [3.1, -0.7], [-3.1, 0.7], [3.1, 0.7]].map(([u, w]) => { p.copy(f.at).addScaledVector(f.side, u).addScaledVector(f.on, w).addScaledVector(f.up, e * 0.25 - 0.3); return skin.put(p.x, p.y, p.z, f.up.x * e, f.up.y * e, f.up.z * e); }); skin.quad(c[0], c[1], c[2], c[3]); }
    }
    this.block(skin.mesh(this.mat), true);
  }

  /** The walls and the roof of a building from outside, open at its doors. */
  private walls(b: (typeof BLOCKS)[number]): void {
    const { rock } = this, skin = new Skin(), open = (x: number, y: number, s: number): boolean => rock.rooms.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1 && s > r.s0 && s < r.s1), doors = rock.rooms.filter((r) => r.x0 > b.x0 && r.x1 < b.x1 && r.s1 - r.s0 < 60);
    skin.lamps = this.lights('out').filter((l) => -l.z > b.s0 - 300 && -l.z < b.s1 + 300);
    skin.coat(b.look, b.color);
    for (const [s, n] of [[b.s0, 1], [b.s1, -1]]) {
      const xs = marks(b.x0, b.x1, doors.flatMap((r) => [r.x0, r.x1]), 20), ys = marks(0, b.top, doors.flatMap((r) => [r.y0, r.y1]), 20);
      for (let a = 1; a < xs.length; a++) for (let c = 1; c < ys.length; c++) { if (open((xs[a] + xs[a - 1]) / 2, (ys[c] + ys[c - 1]) / 2, s)) continue; skin.quad(skin.put(xs[a - 1], ys[c - 1], -s, 0, 0, n), skin.put(xs[a], ys[c - 1], -s, 0, 0, n), skin.put(xs[a - 1], ys[c], -s, 0, 0, n), skin.put(xs[a], ys[c], -s, 0, 0, n)); }
    }
    const ss = marks(b.s0, b.s1, [], 40), ys = marks(0, b.top, [], 40), xs = marks(b.x0, b.x1, [], 40);
    for (const [x, n] of [[b.x0, -1], [b.x1, 1]]) for (let a = 1; a < ss.length; a++) for (let c = 1; c < ys.length; c++) skin.quad(skin.put(x, ys[c - 1], -ss[a - 1], n, 0, 0), skin.put(x, ys[c - 1], -ss[a], n, 0, 0), skin.put(x, ys[c], -ss[a - 1], n, 0, 0), skin.put(x, ys[c], -ss[a], n, 0, 0));
    for (let a = 1; a < xs.length; a++) for (let c = 1; c < ss.length; c++) skin.quad(skin.put(xs[a - 1], b.top, -ss[c - 1], 0, 1, 0), skin.put(xs[a], b.top, -ss[c - 1], 0, 1, 0), skin.put(xs[a - 1], b.top, -ss[c], 0, 1, 0), skin.put(xs[a], b.top, -ss[c], 0, 1, 0));
    this.block(skin.mesh(this.mat), true);
  }
  /** Cobbles down the middle, grass beside them, and the lake. */
  private ground(): void {
    const lights = this.lights('out'), sheet = (look: 'asphalt' | 'leafy' | 'lake' | 'plain', color: number, x0: number, x1: number, s0: number, s1: number, size: number, y: number): void => {
      for (let s = s0; s < s1; s += 900) {
        const skin = new Skin(), e = min(s1, s + 900), xs = marks(x0, x1, [], size), ss = marks(s, e, [], size);
        skin.lamps = lights.filter((l) => -l.z > s - 300 && -l.z < e + 300);
        skin.coat(look, color);
        const at = xs.map((x) => ss.map((q) => skin.put(x, y, -q, 0, 1, 0)));
        for (let a = 1; a < xs.length; a++) for (let b = 1; b < ss.length; b++) skin.quad(at[a - 1][b - 1], at[a][b - 1], at[a - 1][b], at[a][b]);
        this.block(skin.mesh(this.mat), true);
      }
    };
    sheet('asphalt', 0x746c62, -62, 62, -900, SHORE, 21, 0);
    for (const k of [-1, 1]) sheet('leafy', 0x3c5a34, min(k * 62, k * 440), max(k * 62, k * 440), -900, SHORE, 27, -0.2);
    sheet('lake', 0x123a4c, -900, 900, SHORE, 8600, 45, -1);
    const skin = new Skin();
    skin.coat('plain', 0x15231e);
    skin.quad(skin.put(-9000, -3, 9000, 0, 1, 0), skin.put(9000, -3, 9000, 0, 1, 0), skin.put(-9000, -3, -14000, 0, 1, 0), skin.put(9000, -3, -14000, 0, 1, 0));
    this.block(skin.mesh(this.mat), true);
  }
  private night(): void {
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), once('moon over the fair', () => new THREE.MeshBasicMaterial({ color: 0xfff0cc, fog: false }))), halo = new THREE.Sprite(once('halo over the fair', () => new THREE.SpriteMaterial({ map: soft(), color: 0xa8c4dc, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
    moon.position.set(-1500, 2100, -10500); moon.scale.setScalar(260);
    halo.position.copy(moon.position); halo.scale.setScalar(2100);
    this.root.add(moon, halo);
  }
  private fountains(): void {
    const line = [[0.9, 0], [1.2, 0.3], [2, 0.62], [4, 0.86], [6.6, 0.98], [8.6, 0.97], [10, 0.86], [10.8, 0.68]].map(([x, y]) => new THREE.Vector2(x, y));
    for (const j of this.rock.jets) {
      const g = new THREE.LatheGeometry(line, 20), n = g.getAttribute('position').count;
      C.setHex(j.color);
      g.setAttribute('tint', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => C.toArray()).flat(), 3));
      const m = new THREE.Mesh(g, jetMat());
      m.position.copy(j.at);
      m.renderOrder = 4;
      this.water.push(m);
      this.root.add(m);
    }
  }

  /** Send one up, to burst there; `soon` is how long it takes. */
  launch(at: V3, kind = Math.floor(Math.random() * 5), color = Math.floor(Math.random() * SHOW.length), r = 90 + Math.random() * 60, soon = 1.1): void {
    const s = this.shells.reduce((a, b) => (a.t > b.t ? a : b)), u = s.mat.uniforms;
    if (s.t < 2.4) return;
    s.t = -soon; s.burst = false;
    s.mesh.geometry = SHELLS[kind]; s.mesh.position.copy(at); s.mesh.visible = true;
    u.uC.value.setHex(SHOW[color][0]); u.uD.value.setHex(SHOW[color][1]); u.uR.value = r; u.uFall.value = kind === 2 ? 13 : 6;
  }

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    this.clock += dt;
    const t = this.clock;
    bulbMat().uniforms.uH.value = (window.innerHeight * min(2, window.devicePixelRatio)) / 2;
    for (const s of this.shells) {
      if (!s.mesh.visible) continue;
      s.t += dt;
      s.mat.uniforms.uT.value = s.t;
      if (!s.burst && s.t >= 0) { s.burst = true; const far = s.mesh.position.distanceTo(p); C.copy(s.mat.uniforms.uC.value); C.g = max(C.g, C.r * 0.66); this.flash.add(C.multiplyScalar(0.34 * max(0.15, 1 - far / 1800))); this.heard(far); }
      if (s.t > 3.5) s.mesh.visible = false;
    }
    this.flash.multiplyScalar(exp(-2.6 * dt));
    this.rock.balloons.forEach((b, i) => { const k = b.popped || b.at.distanceToSquared(p) > 900 * 900 ? 0 : b.r; M.makeRotationZ(sin(t * 0.9 + i) * 0.12).scale(C2.setScalar(k)).setPosition(b.at.x + sin(t * 0.6 + i * 2) * 1.5, b.at.y + sin(t * 0.8 + i) * 1.4, b.at.z); this.crowd.setMatrixAt(i, M); });
    this.crowd.instanceMatrix.needsUpdate = true;
    this.water.forEach((m, i) => { const h = this.rock.leap(this.rock.jets[i], this.rock.clock); m.visible = h > 3 && m.position.distanceToSquared(p) < 1500 * 1500; if (m.visible) { m.scale.set(0.6 + h / 130, h, 0.6 + h / 130); m.updateMatrix(); } });
    this.beams.forEach((b, i) => { b.rotation.set(0.45 * sin(t * 0.23 + i * 1.7), 0, 0.5 * sin(t * 0.31 + i * 2.3)); });
  }
}
const C2 = V();
export const title = (zone: string): string => NAMES[zone as Zone];
