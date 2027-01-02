import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rope } from './blaze';
import { cave, soft } from './cavern';
import type { Reach, Slide, Timber } from './country';
import { Flesh, model } from './flesh';
import { bladeMat, leafMat, planting, shape, type Sort } from './greens';
import { GATE_Z, SEA_Z, VENT, ZONES, type Jungle, type Limb } from './jungle';
import { Outside, STONES, fallMat, keep, lit, mistMat } from './outside';
import { Saurian } from './saurians';
import { once } from './surfaces';
import { barkMat, waterMat } from './wilds';

/** What Dinosaur Valley looks like: wet earth and ferns, basalt, lava, ash, bones, and amber to collect. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
const { PI, abs, cos, floor, hypot, max, min, sin } = Math;

// ---------------------------------------------------------------- materials

/** Rock with layers, earth with moss and leaves; and where the volcano has been, basalt with fire in its cracks. */
const earthMat = (): THREE.MeshLambertMaterial => lit('earth', {}, {
  vars: 'attribute vec3 rock, soil, lie; varying vec3 vRock, vSoil, vM, vLie;',
  give: 'vRock = rock; vSoil = soil; vLie = lie; vM = normal;',
  color: `vec3 m = normalize(vM), w = pow(abs(m), vec3(4.0)); w /= w.x + w.y + w.z; float far = length(vViewPosition), near = 1.0 - smoothstep(90.0, 420.0, far), hot = vLie.z;
    vec3 ga, gb, gc; vec4 a = tri(vW / 43.0, w, ga), b = tri(vW / 11.0, w, gb), c = tri(vW / 3.1, w, gc); float h = a.b * 0.5 + b.b * 0.32 + c.b * 0.18 * near + 0.09 * (1.0 - near);
    float y = vW.y + (a.a - 0.5) * 9.0 + (b.b - 0.5) * 2.0, band = texture2D(uGrain, vec2(y * 0.017, 0.37)).a, crack = smoothstep(0.62, 0.78, b.b * 0.6 + c.b * 0.4);
    vec3 stone = vRock * (0.5 + 0.85 * h) * mix(0.68 + 0.6 * band, 1.0, hot) * (1.0 - 0.3 * crack * near); stone = mix(stone, vec3(0.07, 0.14, 0.03) * (0.6 + 0.9 * h), (1.0 - hot) * smoothstep(0.44, 0.66, a.a + m.y * 0.25) * 0.75);
    vec3 ground = vSoil * (0.5 + 0.5 * b.b + 0.34 * a.a + 0.2 * (c.b - 0.5) * near); ground = mix(ground, vec3(0.05, 0.115, 0.02) * (0.6 + 0.9 * c.b), (1.0 - hot) * smoothstep(0.42, 0.66, b.a) * 0.75 * step(vSoil.r, vSoil.g * 1.02)); ground = mix(ground, vec3(0.13, 0.085, 0.045) * (0.6 + 0.8 * c.b), (1.0 - hot) * smoothstep(0.6, 0.78, a.a) * 0.6);
    float soft = smoothstep(0.56, 0.78, m.y + (a.b - 0.5) * 0.32 + (b.b - 0.5) * 0.18), shore = (1.0 - smoothstep(0.9, 2.4, vLie.x + (b.b - 0.5) * 2.0)) * (1.0 - hot);
    vec3 o = mix(stone, mix(ground, vec3(0.24, 0.19, 0.12) * (0.5 + 0.8 * c.b), shore * 0.75), soft); o *= 1.0 - 0.5 * (1.0 - smoothstep(0.1, 0.9, vLie.x + (c.b - 0.5) * 0.5)) * (1.0 - hot);
    diffuseColor.rgb = o * (0.5 + 0.5 * vLie.y); tilt = (ga * 1.1 + gb * 0.95 + gc * 0.7 * near) * mix(1.0, 0.4, soft * (1.0 - hot)) * (1.0 - 0.7 * smoothstep(200.0, 1200.0, far)); tilt -= m * dot(tilt, m);
    float vein = abs(a.b - 0.5) * 1.5 + abs(b.a - 0.5) * 0.5, low = max(vLie.x, 0.0); relief = hot * pow(1.0 - smoothstep(0.0, 0.1, vein), 2.0) * exp(-low / 5.0) * (0.65 + 0.35 * sin(uTime * 0.7 + a.a * 30.0)); float glow_ = hot * exp(-low / 13.0) * (0.5 + 0.5 * max(0.0, 0.6 - m.y));
    vec3 fire = vec3(1.5, 0.34, 0.05) * relief + o * vec3(2.5, 0.72, 0.18) * glow_;`,
  normal: 'normal = normalize(normal - (viewMatrix * vec4(tilt, 0.0)).xyz);', shine: 'totalEmissiveRadiance += fire;',
});
/** Lava: a skin that cools and tears, and what is under it. */
const lavaMat = (): THREE.MeshLambertMaterial => lit('lava', { color: 0xffffff, side: THREE.DoubleSide }, {
  vars: 'attribute vec4 flow; varying vec4 vF;', give: 'vF = flow;',
  color: `float t1 = fract(uTime * 0.12), t2 = fract(uTime * 0.12 + 0.5), mixd = abs(1.0 - 2.0 * t1); vec2 go = vF.xy * 9.0, p = vW.xz + vW.y * 0.6 * abs(vF.xy) + (texture2D(uGrain, vW.xz / 97.0).xy - 0.5) * 16.0;
    vec4 a = mix(texture2D(uGrain, (p - go * t1) / 71.0), texture2D(uGrain, (p - go * t2) / 71.0 + 0.4), mixd), b = mix(texture2D(uGrain, (p - go * t1 * 1.3) / 24.0), texture2D(uGrain, (p - go * t2 * 1.3) / 24.0 + 0.7), mixd);
    float e = abs(a.b - 0.5) * 1.4 + abs(b.b - 0.5) * 0.5 - vF.w, skin = smoothstep(0.05, 0.24, e), deep = smoothstep(0.24, 0.5, e); diffuseColor.rgb = vec3(0.05, 0.035, 0.03) * (0.5 + b.a) * skin;
    vec3 fire = mix(vec3(2.1, 1.05, 0.26), vec3(1.25, 0.26, 0.03), smoothstep(0.0, 0.13, e)) * (1.0 - skin) + vec3(0.42, 0.055, 0.01) * (1.0 - deep) * (0.6 + 0.4 * sin(uTime * 0.6 + a.a * 20.0));`,
  shine: 'totalEmissiveRadiance += fire;',
});
const boneMat = (): THREE.MeshLambertMaterial => lit('bone', { color: 0xd9cba6, vertexColors: false }, {
  color: 'float s = texture2D(uGrain, vW.xz / 7.0 + vW.y / 9.0).b, t = texture2D(uGrain, vW.zy / 23.0).a; diffuseColor.rgb *= (0.62 + 0.55 * s) * mix(vec3(1.0), vec3(0.62, 0.6, 0.42), smoothstep(0.5, 0.75, t) * 0.7); relief = s * 0.12;', normal: 'normal = bend(normal, relief);', late: 'outgoingLight += diffuseColor.rgb * 0.16;',
});
const glowMat = (): THREE.MeshLambertMaterial => lit('bomb', { color: 0x2a211d }, { shine: 'float s = texture2D(uGrain, vW.xz * 0.06 + vW.y * 0.05).b; totalEmissiveRadiance += mix(vec3(1.9, 0.62, 0.1), vec3(0.5, 0.06, 0.01), smoothstep(0.3, 0.62, s));' });
/** Ash that climbs out of the crater and leans over with the wind. */
const plumeMat = (): THREE.ShaderMaterial => once('plume', () => new THREE.ShaderMaterial({
  uniforms: { uTime: cave.uTime, uSoft: { value: soft() }, uGrain: cave.uGrain, uBlast: { value: 9 } }, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 puff; varying float vA, vT, vD, vS; uniform float uTime, uBlast; void main(){ float t = fract(uTime * 0.021 + puff.x), up = 1.0 - pow(1.0 - t, 1.7); vec3 p = position + vec3(up * up * 420.0 + sin(puff.y * 40.0 + uTime * 0.2) * 60.0 * t, up * 900.0, cos(puff.y * 31.0) * 80.0 * t - 120.0 * up * up) + vec3(cos(puff.y * 6.28), 0.0, sin(puff.y * 6.28)) * (30.0 + 150.0 * t);
    vec4 m = viewMatrix * vec4(p, 1.0); vT = t; vD = -m.z; vS = puff.y; vA = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.6, 1.0, t)) * 0.62 * smoothstep(30.0, 200.0, -m.z); gl_PointSize = clamp((110.0 + 330.0 * t) * puff.z * 760.0 / -m.z, 2.0, 1000.0); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying float vA, vT, vD, vS; uniform sampler2D uSoft, uGrain; uniform float uBlast, uTime; void main(){ vec2 q = gl_PointCoord; float s = texture2D(uGrain, q * 0.55 + vS * 7.0).b, t2 = texture2D(uGrain, q * 1.4 + vS * 3.0 + uTime * 0.004).b, a = smoothstep(0.1, 0.62, texture2D(uSoft, q).a * (0.5 + s)); vec3 c = mix(vec3(0.1, 0.085, 0.08), vec3(0.5, 0.42, 0.36), clamp(1.05 - q.y + (t2 - 0.5) * 0.9 - 0.2, 0.0, 1.0));
    c += vec3(1.3, 0.34, 0.06) * exp(-vT * 15.0) * (0.35 + 1.1 * exp(-uBlast * 0.7)) * smoothstep(0.2, 0.9, q.y + s * 0.4); c = mix(c, vec3(0.72, 0.66, 0.52), (1.0 - exp(-vD * 0.00016)) * 0.9); gl_FragColor = vec4(c, a * vA); }`,
}));
/** What it throws up when it blows. */
const sparkMat = (): THREE.ShaderMaterial => once('sparks', () => new THREE.ShaderMaterial({
  uniforms: { uBlast: { value: 99 }, uSoft: { value: soft() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute vec4 puff; varying float vA; uniform float uBlast; void main(){ float t = max(0.0, uBlast - puff.w); vec3 p = position + puff.xyz * t - vec3(0.0, 17.0 * t * t, 0.0); vec4 m = viewMatrix * vec4(p, 1.0); vA = step(0.001, t) * smoothstep(7.0, 4.0, t); gl_PointSize = clamp((9.0 + 9.0 * fract(puff.w * 91.0)) * 620.0 / -m.z, 1.5, 90.0); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying float vA; uniform sampler2D uSoft; void main(){ float a = texture2D(uSoft, gl_PointCoord).a; gl_FragColor = vec4(mix(vec3(1.0, 0.25, 0.03), vec3(1.6, 1.1, 0.5), smoothstep(0.4, 0.9, a)) * a * vA, 1.0); }',
}));
const haloMat = (color: number): THREE.SpriteMaterial => once(`halo ${color}`, () => new THREE.SpriteMaterial({ map: soft(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
const amberMat = (): THREE.MeshPhongMaterial => once('amber', () => new THREE.MeshPhongMaterial({ color: 0xff9a1c, emissive: 0xd85a06, emissiveIntensity: 0.8, specular: 0xfff0c8, shininess: 90, transparent: true, opacity: 0.84 }));
const flyMat = (): THREE.MeshBasicMaterial => once('fly', () => new THREE.MeshBasicMaterial({ color: 0x2a1606, side: THREE.DoubleSide }));
const plainMat = (): THREE.MeshLambertMaterial => once('nest', () => new THREE.MeshLambertMaterial({ vertexColors: true }));
const dye = (g: THREE.BufferGeometry, color: number): THREE.BufferGeometry => { const n = g.getAttribute('position').count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };

// ---------------------------------------------------------------- small things

/** A drop of amber, and the fly in it. */
const AMBER = keep(((): THREE.BufferGeometry => { const g = new THREE.IcosahedronGeometry(1.9, 4), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > 0 ? 1 - 0.42 * (y / 1.9) ** 1.4 : 1; p.setXYZ(i, p.getX(i) * k, y * (y > 0 ? 1.45 : 1), p.getZ(i) * k * 0.82); } g.computeVertexNormals(); return g; })());
const FLY = keep(((): THREE.BufferGeometry => {
  const l: THREE.BufferGeometry[] = [new THREE.SphereGeometry(0.24, 8, 6).scale(1, 1.9, 1), new THREE.SphereGeometry(0.17, 8, 6).translate(0, 0.55, 0), new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4).translate(0, 0.9, 0)];
  for (const s of [-1, 1]) { l.push(new THREE.CircleGeometry(0.32, 10).scale(1, 2.1, 1).rotateZ(s * -2.3).translate(s * 0.5, -0.2, 0.06)); for (let i = 0; i < 3; i++) l.push(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 4).rotateZ(s * (1 + i * 0.35)).translate(s * 0.45, 0.25 - i * 0.28, -0.05)); }
  return mergeGeometries(l.map((g) => { g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; }))!;
})());
const NEST = keep(((): THREE.BufferGeometry => {
  const l: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 6 + sin(i * 3.1) * 1.2, g = new THREE.CylinderGeometry(0.16, 0.24, 6.5, 4).rotateZ(PI / 2 + sin(i * 1.7) * 0.25).rotateY(-a + PI / 2 + sin(i * 2.3) * 0.35).translate(cos(a) * r, 0.5 + (i % 5) * 0.45, sin(a) * r); l.push(dye(g, [0x6b5335, 0x7d6443, 0x584428][i % 3])); }
  for (const [x, z] of [[1.9, 2], [-2.2, 1.4], [0.2, -2.3]]) l.push(dye(new THREE.SphereGeometry(1.25, 14, 10).scale(1, 1.35, 1).rotateX(0.5).translate(x, 1.7, z), 0xe4dcc4));
  return mergeGeometries(l)!;
})());
let skull: THREE.BufferGeometry | null = null;
/** The head of something that bit. */
const skullOf = (): THREE.BufferGeometry => (skull ??= keep(((): THREE.BufferGeometry => {
  const f = new Flesh().as(0, 'hide', 0.9).egg(0, 4.4, 2.6, 2.5, 2.3, 2.4).rod([[0, 4.3, 1, 2], [0, 3.6, -4.6, 1.25]], 0.9).as(0, 'hide', 0.4).rods([[1.5, 1.4, 2.6, 0.7], [1.3, 0.9, -1.2, 0.5], [0.6, 0.8, -5, 0.45]]).rod([[-0.7, 0.8, -5, 0.5], [0.7, 0.8, -5, 0.5]]).as(1, 'hide', 0.1).eggs(2.3, 5.0, 1.5, 0.8, 0.95, 0.95).eggs(1.55, 4.4, -1.4, 0.45, 0.6, 1.1).eggs(1.05, 4.1, -4.9, 0.35, 0.32, 0.5);
  return model(f, [1, -1].flatMap((s) => Array.from({ length: 9 }, (_, i) => { const z = -5.2 + i * 0.72, x = s * (0.85 + i * 0.1); return [{ t: 'cyl' as const, x, y: 2.15 + i * 0.05, z, a: 0.03, r1: 0.24, b: 0.62, c: 0.2, look: 'paint' as const, color: 0xf2ead2, ghost: true }, { t: 'cyl' as const, x: x * 0.92, y: 1.5, z: z + 0.3, a: 0.2, r1: 0.03, b: 0.45, c: 0.2, look: 'paint' as const, color: 0xf2ead2, ghost: true }]; }).flat()), 0.24, 1, [0xe0d3ae, 0x2a2018]);
})()));
/** The woods of that time are green all the year round. */
const GREEN: Partial<Record<Sort, number[]>> = { oak: [0x2f5a24, 0x3c6b28, 0x274c26, 0x4c7a2c], willow: [0x5c7f34, 0x6c8a3a, 0x486e30], bush: [0x3f7030, 0x527f30, 0x346030, 0x6a8a38], tuft: [0x8a9440, 0xa39a4c, 0x6f8a38], snag: [0x4a4038, 0x5c5046, 0x3a3430] };

// ---------------------------------------------------------------- all of it

export class Primeval extends Outside<Jungle> {
  protected readonly soil = earthMat();
  private trees: { t: Timber; group: THREE.Group }[] = [];
  private rocks: { s: Slide; mesh: THREE.Mesh; halo: THREE.Sprite | null }[] = [];
  private herd: Saurian[] = [];
  private star: THREE.Group; private flash: THREE.Sprite;
  /** Since the star began to fall, or less than nothing. */
  fall = -1;

  constructor(land: Jungle, rnd: () => number) {
    super(land);
    this.ground();
    this.sea();
    for (const way of land.rivers.keys()) this.river(way);
    this.lavaFall(rnd);
    this.wash(rnd);
    this.volcano(rnd);
    planting(land.plants, (q, run) => this.jobs.push({ q, run }), (mesh, far, from) => this.part(mesh, far, from), leafMat(), bladeMat(), GREEN);
    this.limbs(land.limbs);
    for (const s of land.stones) this.jobs.push({ q: s.q - 800, run: () => { const g = STONES[s.kind].clone(); g.userData = {}; const m = new THREE.Mesh(this.paint(g, null, s.at, s.r), earthMat()); m.position.copy(s.at); m.scale.set(s.r * 1.04, s.r * 0.96, s.r * 1.04); m.rotation.y = s.at.x; m.castShadow = m.receiveShadow = true; this.part(m, 180 + s.r * 75, -Infinity, new THREE.Sphere(s.at, s.r)); } });
    for (const k of land.skulls) this.jobs.push({ q: k.q - 900, run: () => { const m = new THREE.Mesh(skullOf(), boneMat()); m.position.copy(k.at).setY(k.at.y - 6); m.rotation.y = k.yaw; m.scale.setScalar(k.size); m.castShadow = m.receiveShadow = true; this.part(m, 1200, -Infinity, new THREE.Sphere(k.at, 16)); } });
    for (const n of land.nests) { const m = new THREE.Mesh(NEST, plainMat()); m.position.copy(n); m.rotation.y = n.x; m.castShadow = m.receiveShadow = true; this.part(m, 700, -Infinity, new THREE.Sphere(n, 8)); }
    for (const t of land.timbers) { const group = new THREE.Group(), m = new THREE.InstancedMesh(shape('palm', false), bladeMat(), 1); m.setMatrixAt(0, new THREE.Matrix4().makeScale(t.h * 1.3, t.h, t.h * 1.3)); m.setColorAt(0, this.A.setHex(0x567f30)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); group.position.copy(t.foot); this.trees.push({ t, group }); this.root.add(group); }
    for (const s of land.slides) { const hot = s.from.y - s.to.y > 170, mesh = new THREE.Mesh(hot ? STONES[floor(s.r) % 4] : this.paint(Object.assign(STONES[floor(s.r) % 4].clone(), { userData: {} }), null, s.from, s.r), hot ? glowMat() : earthMat()), halo = hot ? new THREE.Sprite(haloMat(0xff7a1e)) : null; mesh.scale.setScalar(s.r); mesh.castShadow = true; if (halo) { halo.scale.setScalar(s.r * 9); this.root.add(halo); } this.rocks.push({ s, mesh, halo }); this.root.add(mesh); }
    for (const b of land.beasts) { const s = new Saurian(b); this.herd.push(s); this.root.add(s.group); }
    this.birds(rnd, [[0, 0.28], [0, 0.6], [2, 0.45], [6, 0.72]]);
    this.strew(rnd, (way) => (way === 'herd' || way === 'crater' ? 7 : 9), (p) => land.floor(p.x, p.y, p.z) + 7, () => { const g = new THREE.Group(), m = new THREE.Mesh(AMBER, amberMat()); m.renderOrder = 2; g.add(new THREE.Mesh(FLY, flyMat()), m); return g; });
    // What came down at the very end.
    this.star = new THREE.Group();
    const head = new THREE.Sprite(haloMat(0xfff0c8)), tail = new THREE.Mesh(new THREE.ConeGeometry(70, 1500, 20, 1, true).translate(0, 750, 0), once('tail', () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vN, vV; varying float vU; void main(){ vU = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec3 vN, vV; varying float vU; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.85, 0.5), 1.0 - vU) * e * pow(1.0 - vU, 1.4) * 0.9, 1.0); }' })));
    head.scale.setScalar(620);
    tail.rotation.z = PI;
    const turn = new THREE.Group(); turn.add(tail); tail.rotation.z = 0; this.star.add(head, turn);
    turn.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.72, 0.62, 0.3).normalize());
    this.flash = new THREE.Sprite(haloMat(0xffd9a0));
    this.flash.position.set(-900, 20, -14000); this.star.visible = this.flash.visible = false;
    this.root.add(this.star, this.flash);
    this.ready(rnd, [earthMat(), lavaMat(), boneMat(), barkMat(), waterMat(), fallMat(true), mistMat(), glowMat()], [leafMat(), bladeMat()]);
  }

  /** Rock, soil, height over the river, light in the nooks, and how hot it is. */
  protected paint(g: THREE.BufferGeometry, nook: ArrayLike<number> | null, stone: V3 | null = null, k = 1): THREE.BufferGeometry {
    const p = g.getAttribute('position'), n = p.count, rock = new Float32Array(n * 3), soil = new Float32Array(n * 3), lie = new Float32Array(n * 3), { land } = this, whole = stone && land.spot(stone.x, stone.z);
    for (let i = 0; i < n; i++) {
      const x = stone ? stone.x + p.getX(i) * k : p.getX(i), y = stone ? stone.y + p.getY(i) * k : p.getY(i), z = stone ? stone.z + p.getZ(i) * k : p.getZ(i), s = whole || land.spot(x, z), r = land.rivers[s.way][s.i], off = s.d - s.half - s.bank - s.run, near = 1 - smoothstep(hypot(x - VENT.x, z - VENT.z), 800, 1500), hot = max(land.hot(s.way, s.i), off > 0 ? near : 0), q = smoothstep(off, 0, 200) * near;
      rock.set([lerp(r.rock.r, 0.075, q), lerp(r.rock.g, 0.062, q), lerp(r.rock.b, 0.055, q)], i * 3); soil.set([lerp(r.soil.r, 0.065, q), lerp(r.soil.g, 0.055, q), lerp(r.soil.b, 0.048, q)], i * 3);
      const dry = r.zone === 'plain' || r.zone === 'bones' || r.zone === 'king';
      lie.set([y - s.level + (dry ? 7.5 : 0), nook ? nook[i] : 1, hot], i * 3);
    }
    g.setAttribute('rock', new THREE.BufferAttribute(rock, 3)); g.setAttribute('soil', new THREE.BufferAttribute(soil, 3)); g.setAttribute('lie', new THREE.BufferAttribute(lie, 3));
    return g;
  }
  protected reach(x: number, z: number, size: number, ends: [number, number]): void { for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const d = this.land.deep(x + (i / 6) * size, z + (j / 6) * size); if (d) { ends[0] = min(ends[0], d[0]); ends[1] = max(ends[1], d[1]); } } }

  // -------------------------------------------------------------- water and fire

  private sea(): void {
    const g = new THREE.PlaneGeometry(14000, 7600, 60, 36).rotateX(-PI / 2).translate(0, -0.25, SEA_Z - 3800), n = g.getAttribute('position').count, flow = new Float32Array(n * 4), edge = new Float32Array(n * 2), rock = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { flow.set([0, -0.25, 0.35, 0.03], i * 4); edge.set([40, 0], i * 2); rock.set([0.05, 0.07, 0.05], i * 3); }
    g.setAttribute('flow', new THREE.BufferAttribute(flow, 4)); g.setAttribute('edge', new THREE.BufferAttribute(edge, 2)); g.setAttribute('rock', new THREE.BufferAttribute(rock, 3));
    g.computeBoundingSphere();
    this.part(new THREE.Mesh(g, waterMat()), 1e5);
  }
  /** What flows along a way, in strips; lava runs down, whichever way one flies. */
  private river(way: number): void {
    const { land } = this, river = land.rivers[way], N = 14;
    const cut = new Set(land.falls.filter((f) => f.way === way).map((f) => f.i));
    for (let from = 0; from < river.length - 1; from += 20) {
      const list = Array.from({ length: min(21, river.length - from) }, (_, k) => land.flow(way, from + k));
      for (const lava of [false, true]) {
        if (!list.some((f) => f && f.lava === lava)) continue;
        this.jobs.push({ q: river[from].q - 1100, run: () => {
          const pos: number[] = [], flow: number[] = [], edge: number[] = [], rock: number[] = [], idx: number[] = [];
          list.forEach((f, k) => {
            const i = from + k, c = river[i], up = way === 3 && lava ? -1 : way === 4 && i < river.length * 0.5 ? -0.3 : 1, quick = (c.zone === 'lagoon' ? 0.12 : c.zone === 'swamp' ? 0.18 : lava ? 0.9 : 0.6) * up, lake = lava ? smoothstep(c.half, 40, 90) : 0, level = f?.level ?? 0;
            for (let j = 0; j <= N; j++) {
              const v = ((j / N) * 2 - 1) * (c.half + (lava ? 5 : 7));
              pos.push(c.x - c.uz * v, level + (lava ? 0.9 * (1 - (v / (c.half + 5)) ** 2) : 0), c.z + c.ux * v); flow.push(c.ux * quick, c.uz * quick, c.zone === 'swamp' ? 0.01 : 0.06, lava ? 0.02 - 0.03 * lake : 0.02); edge.push(c.half + c.bank * 0.3 - abs(v), c.zone === 'lagoon' ? 0.3 : 1); rock.push(c.soil.r * 0.35, c.soil.g * 0.42, c.soil.b * 0.35);
              if (f && f.lava === lava && list[k + 1] && list[k + 1]!.lava === lava && j < N && !cut.has(i + 1)) { const o = k * (N + 1) + j; idx.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); }
            }
          });
          if (!idx.length) return;
          const g = new THREE.BufferGeometry();
          for (const [name, l, s] of [['position', pos, 3], ['flow', flow, 4], ['edge', edge, 2], ['rock', rock, 3]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(l, s));
          g.setIndex(idx); g.computeVertexNormals();
          const ny = g.getAttribute('normal'); let sum = 0; for (let i = 0; i < ny.count; i++) sum += ny.getY(i);
          if (sum < 0) { for (let t = 0; t < idx.length; t += 3) [idx[t], idx[t + 1]] = [idx[t + 1], idx[t]]; g.setIndex(idx); g.computeVertexNormals(); }
          g.computeBoundingSphere();
          const m = new THREE.Mesh(g, lava ? lavaMat() : waterMat());
          m.receiveShadow = !lava;
          this.part(m, 3600);
        } });
      }
    }
  }
  /** Where the crater runs over, and steam where the lava gets to the water. */
  private lavaFall(rnd: () => number): void {
    const { land } = this;
    for (const f of land.falls) {
      const c = f.at, high = f.top - f.low, n = 12, m = 18, pos: number[] = [], flow: number[] = [], idx: number[] = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const v = ((j / n) * 2 - 1) * f.half * 1.02, d = (i / m) ** 1.5 * (high + 2), s = f.horn * min(1.5, (v / f.half) ** 2) + Math.sqrt(d) * 0.75; pos.push(c.x - c.uz * v + c.ux * s, f.top + 0.8 - d, c.z + c.ux * v + c.uz * s); flow.push(c.ux * 1.5, c.uz * 1.5, 0, 0.14); if (j < n && i < m) { const o = j * (m + 1) + i; idx.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1); } }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 4)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
      this.part(new THREE.Mesh(g, lavaMat()), 3600);
      const halo = new THREE.Sprite(haloMat(0xff6a1a)); halo.position.set(c.x + c.ux * 14, f.low + 14, c.z + c.uz * 14); halo.scale.setScalar(130); this.part(halo, 900, -Infinity, new THREE.Sphere(halo.position, 40));
    }
    const river = land.rivers[3], k = river.findIndex((_, i) => land.flow(3, i)?.lava), c = river[k];
    this.mist(Array.from({ length: 54 }, () => { const v = (rnd() * 2 - 1) * c.half * 1.2, s = (rnd() - 0.4) * 34; return V(c.x - c.uz * v + c.ux * s, 101 + rnd() * 4, c.z + c.ux * v + c.uz * s); }), 30, 46, 0.3, rnd);
    for (const [way, at, n] of [[2, 0.16, 26], [2, 0.34, 26], [2, 0.52, 26], [2, 0.7, 26], [2, 0.86, 26], [0, 0.34, 16], [0, 0.66, 16]]) this.mist(Array.from({ length: n }, () => land.over(way, at + (rnd() - 0.5) * 0.12, (rnd() * 2 - 1) * 40, 1)), 34, 5, 0.16, rnd);
  }
  /** Brooks that fall into the canyon and into the jungle. */
  private wash(rnd: () => number): void {
    const { land } = this;
    for (const [way, k, side, wide] of [[3, 0.13, 1, 15], [3, 0.24, -1, 19], [3, 0.36, 1, 14], [3, 0.44, -1, 9], [3, 0.55, 1, 17], [0, 0.48, 1, 8]]) {
      const c = land.reach(way, k), all = c.half + c.bank + c.run + 8, n = 12, m = 46, line: V3[] = [];
      for (let i = 0; i <= m; i++) { const d = lerp(all, c.half + c.bank * 0.2, i / m), x = c.x - c.uz * d * side, z = c.z + c.ux * d * side; line.push(V(x, max(c.level, land.ground(x, z)) + 1.9, z)); }
      for (let i = 1; i <= m; i++) line[i].y = min(line[i].y, line[i - 1].y);
      const x = V(c.ux, 0, c.uz);
      this.curtain((j, i) => line[i].clone().addScaledVector(x, ((j / n) * 2 - 1) * wide * (0.8 + 0.5 * (i / m))), wide * 2, n, m, false, 2200, 0.16);
      this.mist(Array.from({ length: 20 }, () => line[m].clone().add(V((rnd() - 0.5) * (12 + wide), 0, (rnd() - 0.5) * (12 + wide * 1.6)))), 22, 20, 0.26, rnd);
    }
  }
  private volcano(rnd: () => number): void {
    const at = V(VENT.x, 335, VENT.z), n = 150, pos = new Float32Array(n * 3), puff = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos.set([at.x, at.y + 30, at.z], i * 3); puff.set([i / n, rnd(), 0.7 + rnd() * 0.6], i * 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('puff', new THREE.BufferAttribute(puff, 3));
    const plume = new THREE.Points(g, plumeMat());
    plume.frustumCulled = false; plume.renderOrder = 4;
    const m = 260, from = new Float32Array(m * 3), fly = new Float32Array(m * 4);
    for (let i = 0; i < m; i++) { const a = rnd() * 6.28, r = rnd() * 34; from.set([at.x + cos(a) * rnd() * 20, at.y - 8, at.z + sin(a) * rnd() * 20], i * 3); fly.set([cos(a) * r, 60 + rnd() * 62, sin(a) * r, rnd() * 1.3], i * 4); }
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.BufferAttribute(from, 3)); s.setAttribute('puff', new THREE.BufferAttribute(fly, 4));
    const sparks = new THREE.Points(s, sparkMat());
    sparks.frustumCulled = false; sparks.renderOrder = 5;
    const halo = new THREE.Sprite(haloMat(0xff5a14));
    halo.position.set(at.x, VENT.rim + 10, at.z); halo.scale.set(620, 360, 1);
    this.root.add(plume, sparks);
    this.part(halo, 1e5, 500, new THREE.Sphere(halo.position, 1));
    // The mountain itself, for whoever is still too far away for the ground there to have been made.
    this.jobs.push({ q: -1, run: () => {
      const A = 64, R = [110, 150, 190, 240, 310, 400, 520, 660, 830, 1020, 1240, 1500], p: number[] = [], idx: number[] = [];
      R.forEach((r, j) => { for (let i = 0; i <= A; i++) { const a = (i / A) * 2 * PI, x = VENT.x + cos(a) * r, z = VENT.z + sin(a) * r; p.push(x, this.land.spot(x, z).g - 6, z); if (i < A && j < R.length - 1) { const o = j * (A + 1) + i; idx.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); } } });
      const far = new THREE.BufferGeometry();
      far.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); far.setIndex(idx); far.computeVertexNormals(); far.computeBoundingSphere();
      if (far.getAttribute('normal').getY(200) < 0) { for (let t = 0; t < idx.length; t += 3) [idx[t], idx[t + 1]] = [idx[t + 1], idx[t]]; far.setIndex(idx); far.computeVertexNormals(); }
      this.part(new THREE.Mesh(this.paint(far, null), earthMat()), 1e5, 2100, new THREE.Sphere(at, 1));
    } });
  }

  // -------------------------------------------------------------- wood and bones

  private limbs(list: readonly Limb[]): void {
    const groups = new Map<string, Limb[]>();
    for (const l of list) { const key = `${l.what === 'bone'},${floor(l.points[0].z / 70)}`, g = groups.get(key); if (g) g.push(l); else groups.set(key, [l]); }
    for (const [key, some] of groups) this.jobs.push({ q: some.reduce((a, l) => min(a, l.q), Infinity) - 900, run: () => {
      const bone = key.startsWith('true'), parts = some.map((l) => rope(l, l.what === 'vine' ? 5 : 10));
      if (bone) for (const l of some) if (l.points.length > 12) l.points.forEach((p, i) => { // vertebrae, each with its spine
        const d = l.points[min(i + 1, l.points.length - 1)].clone().sub(l.points[max(0, i - 1)]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d), r = l.r[i];
        for (const g of [new THREE.SphereGeometry(r * 1.45, 12, 9).scale(1, 0.9, 1.25), new THREE.BoxGeometry(r * 0.5, r * 3, r * 1.1).translate(0, r * 1.9, 0), new THREE.BoxGeometry(r * 4.4, r * 0.5, r * 0.9)]) parts.push(g.applyQuaternion(q).translate(p.x, p.y, p.z));
      });
      const names = ['position', 'normal', 'uv'], g = mergeGeometries(parts.map((q) => { for (const a of Object.keys(q.attributes)) if (!names.includes(a)) q.deleteAttribute(a); return q.index ? q.toNonIndexed() : q; }))!;
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, bone ? boneMat() : barkMat());
      m.castShadow = m.receiveShadow = true;
      this.part(m, 1500);
    } });
  }

  // -------------------------------------------------------------- what moves

  update(dt: number, p: V3, eye: V3): void {
    super.update(dt, p, eye);
    const { land } = this, t = cave.uTime.value;
    for (const { t: k, group } of this.trees) { group.visible = k.foot.distanceToSquared(p) < 900 * 900; if (group.visible) group.quaternion.setFromUnitVectors(UP, D.copy(k.tip).sub(k.foot).normalize()); }
    for (const { s, mesh, halo } of this.rocks) { mesh.visible = (halo ? s.state === 'falls' : s.state !== 'gone') && s.from.distanceToSquared(p) < 900 * 900; if (halo) { halo.visible = mesh.visible; halo.position.copy(s.at); } mesh.position.copy(s.at); if (s.state === 'falls') { mesh.rotation.x += dt * 3; mesh.rotation.z += dt * 1.7; } }
    for (const s of this.herd) { const b = s.is, d = b.at.distanceTo(p); s.group.visible = b.state !== 'gone' && !(b.pose === 'joins' && b.state === 'waits') && d < (b.size > 0.8 && (b.breed === 'longneck' || b.breed === 'rex') ? 900 : b.breed === 'runner' ? 330 : 460); if (s.group.visible) s.move(t, dt, p, d < 230); }
    plumeMat().uniforms.uBlast.value = sparkMat().uniforms.uBlast.value = land.blast;
    if (this.fall >= 0) {
      this.fall += dt;
      const u = min(1, this.fall / 7.5), w = this.fall - 7.5;
      this.star.visible = u < 1; this.flash.visible = w > 0 && w < 9;
      this.star.position.set(lerp(3600, -900, u), lerp(4300, 60, u ** 1.15), lerp(-9500, -14000, u));
      if (w > 0) { const k = smoothstep(w, 0, 0.25) * clamp(1 - w / 9, 0, 1); this.flash.scale.set(9000 * k + 800, 5200 * k + 300, 1); }
    }
  }
  /** Lit by the fire below where no sky is. */
  lit(p: V3, out: THREE.Color): THREE.Color { const d = this.land.day(p.x, p.y, p.z); return out.setRGB(0.2 + 0.34 * d, 0.11 + 0.36 * d, 0.08 + 0.36 * d); }
  /** Where the gate belongs. */
  get gate(): Reach { const r = this.land.rivers[6]; return r.reduce((a, b) => (abs(b.z - GATE_Z) < abs(a.z - GATE_Z) ? b : a)); }
}
const UP = V(0, 1, 0), D = V();
export const title = (zone: string): string => ZONES[zone as keyof typeof ZONES].name;
