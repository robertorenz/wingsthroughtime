import * as THREE from 'three';
import { makeAirship } from '../boss';
import { makeGrandstand } from './ages';
import { Kit } from './kit';
import { Things, boulder, glow, glowTexture } from './strange';

/** What stands and moves about in the second set of strange levels. The same rules as in `strange.ts` hold for it. */

const WHITE = 0xf6f4ee, RED = 0xc0392b, GOLD = 0xf2b544, DARK = 0x2c3236, STEEL = 0xb4bdc2, TEAL = 0x3f8f86, OAK = 0xa87446, WALNUT = 0x6b4329, GREEN = 0x5c9450;
export const ICE = [0xbfe0f0, 0xe8f4fa, 0x8fc4de], RUST = [0x9c4a2c, 0xb8623c, 0x7c3822], TRUNK = [0x6a4a30, 0x7d5a3a, 0x573c26];
const pick = <T>(a: readonly T[], i: number): T => a[((i % a.length) + a.length) % a.length];
const halo = (r: number, color: number, opacity = 0.8): THREE.Mesh => new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending }));
const part = (build: (k: Kit) => void, x = 0, y = 0, z = 0): THREE.Group => {
  const k = new Kit(), g = new THREE.Group();
  build(k);
  g.add(k.build());
  g.position.set(x, y, z);
  return g;
};
/** A ring flat on the ground; `paint` sets its colour. */
const ring = (r: number, w: number, color: number, opacity = 0.8): THREE.Mesh => {
  const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 56), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.4;
  return m;
};

// ---------------------------------------------------------------- somewhere to land

/** A place to land on. `userData.pad` says how high, half as wide and half as long it is. */
export function makePad(style: 'snow' | 'airship' | 'train'): THREE.Group {
  const pad = { snow: { h: 0.7, w: 17, d: 95 }, airship: { h: 17, w: 17, d: 62 }, train: { h: 9.4, w: 7.5, d: 60 } }[style], { h, w, d } = pad, k = new Things();
  if (style === 'snow') {
    k.box('plain', w * 2, 0.3, d * 2, 0xd3e6f0, 0, 0, 0);
    // The camp, off to one side of the skiway.
    for (const [x, z, c] of [[-34, 20, 0xd2562f], [-46, 2, 0xe0a33a], [-32, -14, 0xd2562f], [-50, -32, 0x3f6f9f]] as const) k.box('plain', 9, 5, 13, c, x, 0.8, z).gable('plain', 9, 13, 2.4, 0xf4f8fa, x, 5.8, z).box('lit', 0.2, 1.6, 2, 0xffffff, x + 4.6, 2.6, z + 3).box('lit', 0.2, 1.6, 2, 0xffffff, x + 4.6, 2.6, z - 3);
    k.cyl('metal', 0.3, 0.2, 22, STEEL, -26, 11, 36, 'y', 8).box('plain', 6, 3.4, 0.2, RED, -22.8, 18, 36);
    for (let i = 0; i < 5; i++) k.cyl('plain', 0.8, 0.5, 2.6, [0xc0392b, 0xf2b544, 0x2f6f9f][i % 3], -22 - i * 2, 1.5, 48 + (i % 2) * 2, 'y', 10).ball('plain', 0.6, 0.6, 0.6, 0xd9a57c, -22 - i * 2, 3.3, 48 + (i % 2) * 2, 10);
  } else if (style === 'airship') {
    // A deck on the back of a great cream and teal airship.
    k.ball('plain', 25, 16, 86, 0xf0e6cc, 0, -1.6, 0, 40);
    for (const x of [-1, 1]) k.ball('plain', 8, 15, 84, TEAL, x * 17.6, -2.2, 0, 24).box('plain', 24, 1, 20, 0xb5473a, x * 24, -2, 70).cyl('plain', 2.6, 1.6, 9, DARK, x * 27, -8, -14, 'z', 14).cyl('plain', 2.6, 1.6, 9, DARK, x * 27, -8, 26, 'z', 14);
    k.box('plain', 1.2, 22, 20, 0xb5473a, 0, 4, 74).box('planks', w * 2, 1.4, d * 2, OAK, 0, h - 1.4, 0).box('planks', 9, 4.4, 34, WALNUT, 0, -21, -16).box('lit', 9.2, 1.4, 30, 0xffffff, 0, -19.4, -16);
    for (const x of [-1, 1]) for (let i = 0; i < 9; i++) k.cyl('planks', 0.5, 0.5, 7, OAK, x * (w - 1), h - 4, -56 + i * 14);
    k.note(0, 5, 0, 22, 10.4, 60);
  } else {
    // Flat roofs, close-coupled, and an engine at the head of them.
    for (let i = 0; i < 4; i++) {
      const z = d - 15 - i * 30;
      k.box('planks', w * 2, 5.6, 28, pick([0x8a4a38, 0x3f6b8d, 0x6f7a4a, 0xb5803a], i), 0, 2.8, z).box('plain', w * 2 + 0.8, 1, 29.4, 0xd9d2c0, 0, h - 1, z).box('plain', w * 2 - 1, 1, 29, DARK, 0, 1.8, z);
      for (const x of [-1, 1]) for (const q of [-9, 9]) k.cyl('plain', 1.7, 1.7, 0.7, 0x4a4d50, x * (w - 0.6), 1.7, z + q, 'x', 18).box('planks', 0.3, 4, 6, 0x5b4a3c, x * (w + 0.1), 3.4, z + q * 0.4);
    }
    k.cyl('plain', 5, 5, 24, 0x27343f, 0, 8, -d - 20, 'z', 26).box('plain', 13, 11, 10, 0x27343f, 0, 3, -d - 5).box('plain', 14, 1, 12, RED, 0, 14, -d - 5).cyl('plain', 1.7, 2.6, 6, DARK, 0, 15, -d - 28).ball('metal', 2, 2, 2, GOLD, 0, 13.4, -d - 18);
    for (const x of [-1, 1]) for (let i = 0; i < 3; i++) k.cyl('plain', 3, 3, 0.9, RED, x * 5.6, 3, -d - 12 - i * 7, 'x', 22);
    k.note(0, h / 2 - 1, 0, w, h / 2 - 1.2, d);
  }
  const g = k.done(), lamp = glow(0x6fe07a), strip = new THREE.Mesh(new THREE.PlaneGeometry(style === 'train' ? 3 : 11, d * 2 - 8), new THREE.MeshLambertMaterial({ color: style === 'snow' ? 0xf7fbfd : 0xf3e6b8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  strip.rotation.x = -Math.PI / 2;
  strip.position.y = (style === 'snow' ? 0.32 : h) + 0.06;
  g.add(strip);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), lamp);
    m.position.set(s * (w - 1), h + 0.6, d - 3 - (i * (d * 2 - 6)) / 11);
    g.add(m);
  }
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(([[0, 0], [7, 8], [3, 8], [3, 17], [-3, 17], [-3, 8], [-7, 8]] as const).map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.MeshBasicMaterial({ color: GOLD, side: THREE.DoubleSide, fog: false }));
  arrow.position.set(0, h + 9, d);
  g.add(arrow);
  let t = 0;
  g.userData.tick = (dt: number): void => { t += dt; arrow.position.y = h + 9 + Math.sin(t * 4) * 1.6; };
  g.userData.arrow = arrow;
  g.userData.pad = pad;
  return g;
}

// ---------------------------------------------------------------- Antarctica

/** A flare on the ice. It shows through any weather. */
export function makeFlare(color = 0xff4a2e): THREE.Group {
  const g = part((k) => { k.cyl('plain', 1.6, 2.2, 1.4, 0xe8eef2, 0, 0.6, 0, 'y', 12).cyl('plain', 0.4, 0.3, 4, DARK, 0, 3, 0, 'y', 8); }), a = halo(15, color), b = halo(4.5, 0xffe2c0, 1);
  a.position.y = b.position.y = 5.6;
  g.add(a, b);
  let t = Math.random() * 9;
  g.userData.tick = (dt: number): void => { t += dt * 13; a.scale.setScalar(1 + 0.14 * Math.sin(t) * Math.sin(t * 0.37)); };
  return g;
}

/** A humpback. It comes up out of the water, hangs there, and goes back down with a splash. */
export function makeWhale(phase: number): THREE.Group {
  const g = new THREE.Group(), body = part((k) => {
    k.ball('plain', 3.6, 3.4, 11, 0x35454f, 0, 0, 0, 22).ball('plain', 3.2, 2.6, 8.6, 0xd9e2e4, 0, -1.1, -2, 20).ball('plain', 1.6, 1.4, 6, 0x35454f, 0, 0.2, 12, 14);
    for (const s of [-1, 1]) k.box('plain', 9, 0.5, 2.4, 0x46565f, s * 7, -1.4, -2.6, s * 0.5, s * -0.35).box('plain', 6, 0.5, 3, 0x35454f, s * 3, 0.2, 18.4, s * -0.5);
    k.ball('plain', 0.5, 1, 1.4, 0x35454f, 0, 3.4, 4);
  }), foam = new THREE.Mesh(new THREE.CylinderGeometry(9, 6, 3, 22, 1, true), new THREE.MeshLambertMaterial({ color: 0xf2f8fa, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, emissive: 0x6a7a80 }));
  foam.position.y = 1.4;
  g.add(body, foam);
  let t = phase;
  g.userData.tick = (dt: number): void => {
    t += dt;
    const c = (t % 5.2) / 2.6, up = c < 1 ? Math.sin(c * Math.PI) : 0;
    body.position.set(0, -13 + up * 23, 8 - c * 26);
    body.rotation.x = 1.05 - c * 1.9;
    body.visible = c < 1;
    (foam.material as THREE.MeshLambertMaterial).opacity = c < 0.3 || (c > 0.8 && c < 1.3) ? 0.7 : 0;
    foam.position.z = c < 0.5 ? 8 : -16;
  };
  return g;
}

/** The southern lights, over the horizon. `userData.show(how bright)`. */
export function makeAurora(): THREE.Mesh {
  const uniforms = { t: { value: 0 }, a: { value: 1 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 230, 120, 1), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float t; varying vec2 v; void main(){ v = uv; vec3 p = position; p.z += sin(p.x * 0.012 + t * 0.4) * 46.0 + sin(p.x * 0.031 - t * 0.6) * 20.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform float t, a; varying vec2 v;
      void main(){
        float x = v.x * 60.0, ray = 0.5 + 0.5 * sin(x * 2.3 + sin(x * 0.7 + t * 0.7) * 2.0) * sin(x * 5.1 - t * 1.3), big = 0.55 + 0.45 * sin(v.x * 9.0 + t * 0.5);
        float body = smoothstep(0.0, 0.12, v.y) * pow(1.0 - v.y, 1.5) * (0.45 + ray * 0.55) * big;
        vec3 c = mix(vec3(0.12, 0.95, 0.5), vec3(0.1, 0.55, 0.85), smoothstep(0.15, 0.8, v.y));
        gl_FragColor = vec4(c * body * a * 1.1, 1.0);
      }`,
  }));
  m.userData.show = (dt: number, a: number): void => { uniforms.t.value += dt; uniforms.a.value = a; m.visible = a > 0.01; };
  return m;
}

// ---------------------------------------------------------------- Mars

/** An old lander, still calling home. */
export function makeProbe(i: number): THREE.Group {
  const g = part((k) => {
    if (i % 3 === 0) { // a rover
      k.box('plain', 7, 2, 9, WHITE, 0, 3.4, 0).box('metal', 9, 0.4, 11, 0x2f4f7f, 0, 5.6, 0).cyl('metal', 0.4, 0.3, 6, STEEL, 2, 8, -3, 'y', 8).box('plain', 2.4, 1.2, 1.4, DARK, 2, 11, -3);
      for (const x of [-1, 1]) for (const z of [-4, 0, 4]) k.cyl('plain', 1.5, 1.5, 1.2, DARK, x * 4.6, 1.5, z, 'x', 14);
    } else {
      k.cyl('metal', 4.4, 4.4, 2, 0xd8c79a, 0, 4, 0, 'y', 8).cyl('plain', 3.4, 3.4, 0.8, WHITE, 0, 5.4, 0, 'y', 8).cyl('metal', 0.3, 0.3, 5, STEEL, 1, 8, 0, 'y', 8).add('plain', new THREE.SphereGeometry(2.6, 18, 8, 0, 7, 0, 1), WHITE, 1, 9, 0, 2.4);
      for (let q = 0; q < 3; q++) k.cyl('metal', 0.4, 0.3, 6, STEEL, Math.cos(q * 2.1) * 4.6, 2.4, Math.sin(q * 2.1) * 4.6).cyl('metal', 1.4, 1.4, 0.4, STEEL, Math.cos(q * 2.1) * 4.6, 0.2, Math.sin(q * 2.1) * 4.6);
      for (const x of i % 3 === 1 ? [-1, 1] : []) k.cyl('metal', 5, 5, 0.3, 0x2f4f7f, x * 9.4, 5.6, 0, 'y', 10);
    }
  }), a = halo(12, 0x58e6ff, 0.75), r = ring(20, 0.9, 0x7fe9ff, 0.6);
  a.position.y = 13;
  g.add(a, r);
  let t = i;
  g.userData.tick = (dt: number): void => { t += dt; a.scale.setScalar(0.35 + (t % 1) * 0.8); r.scale.setScalar(0.3 + (t % 1) * 0.7); };
  g.userData.paint = [a.material, r.material];
  return g;
}

// ---------------------------------------------------------------- above the clouds

/** An island hanging in the air, with trees and a house on top and a waterfall over its edge. The top is at `y`. */
export function makeIsle(y: number, r: number, seed: number): THREE.Group {
  const k = new Things(), rock = [0x7d7468, 0x93887a, 0x665e55];
  for (let i = 0; i < 6; i++) {
    const q = r * (1 - i * 0.165);
    boulder(k, Math.sin(i * 2 + seed) * r * 0.08, y - 3 - i * r * 0.2, Math.cos(i * 3 + seed) * r * 0.08, q, r * 0.19, q, pick(rock, i + seed), seed + i);
  }
  k.ball('plain', r * 1.04, 2.6, r * 1.04, 0x6d9a4c, 0, y - 0.6, 0, 26);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + seed, q = r * (0.3 + (i % 4) * 0.17), h = 5 + (i % 3) * 2, x = Math.cos(a) * q, z = Math.sin(a) * q;
    if (Math.hypot(x, z + r * 0.1) < r * 0.28) continue;
    k.cyl('planks', 0.6, 0.4, h * 0.6, WALNUT, x, y + h * 0.3 + 1, z, 'y', 7).ball('plain', h * 0.42, h * 0.5, h * 0.42, pick([0x4f8a4a, 0x6b9a48, 0x3f7650], i), x, y + h * 0.9 + 1, z, 9);
  }
  k.box('stone', r * 0.36, 5, r * 0.28, 0xeae0cc, 0, y + 1, 0).gable('planks', r * 0.36, r * 0.28, 3.6, 0xb5553a, 0, y + 6, 0).box('lit', 1.6, 1.8, 0.2, 0xffffff, r * 0.08, y + 3, r * 0.145).box('planks', 1.8, 3.2, 0.2, TEAL, -r * 0.06, y + 1, r * 0.145);
  k.note(0, y - r * 0.32, 0, r * 0.84, r * 0.34, r * 0.8).note(0, y + 4, 0, r * 0.62, 4.6, r * 0.6);
  const g = k.done(true), fall = sheet(y + 6, r * 0.26);
  fall.position.set(r * 0.42, -6, r * 0.96);
  g.add(fall);
  g.userData.tick = fall.userData.run;
  return g;
}

/** A paper lantern let up into the sky. */
export function makeLantern(y: number): THREE.Group {
  const g = part((k) => { k.cyl('plain', 2.2, 3.1, 5.4, 0xf2a24a, 0, 0, 0, 'y', 14).cyl('plain', 3.2, 2.6, 0.7, 0xd9632f, 0, 2.9, 0, 'y', 14).cyl('plain', 2.3, 2.3, 0.5, 0xd9632f, 0, -2.8, 0, 'y', 14); }), in_ = new THREE.Group(), h = halo(9, 0xffb347, 0.7);
  h.renderOrder = 2;
  in_.add(g, h);
  in_.position.y = y;
  const out = new THREE.Group().add(in_);
  let t = y;
  out.userData.tick = (dt: number): void => { t += dt; in_.position.y = y + Math.sin(t * 1.6) * 0.7; in_.rotation.z = Math.sin(t * 1.1) * 0.08; };
  return out;
}

// ---------------------------------------------------------------- the lost world

const HIDE = 0x6d7a4a, BELLY = 0xb9b083;

/** A long neck: the biggest thing that ever walked. Fly round it, or under its chin. */
export function makeLongneck(side: -1 | 1): THREE.Group {
  const k = new Things(), C1 = 0x7a8274, C2 = 0xa7a690;
  k.ball('plain', 10, 9.4, 17, C1, 0, 17, 0, 22).ball('plain', 8.6, 6, 14, C2, 0, 13, 0, 18);
  for (const x of [-1, 1]) for (const z of [-9, 9]) k.cyl('plain', 3, 3.6, 15, C1, x * 6, 7, z, 'y', 14).cyl('plain', 3.5, 3.2, 1.6, 0x5d6358, x * 6, 0.8, z, 'y', 14);
  for (let i = 0; i < 9; i++) k.ball('plain', 4.6 - i * 0.48, 4 - i * 0.42, 5.4, C1, 0, 17 - i * 1.7, 17 + i * 5.6, 14);
  const g = k.done(true), neck = part((q) => {
    for (let i = 0; i < 10; i++) q.ball('plain', 3.9 - i * 0.21, 4.4, 3.9 - i * 0.21, C1, side * i * 1.5, i * 4, -i * 1.4, 14);
    q.ball('plain', 2.7, 2.4, 4.2, C1, side * 15.4, 38.4, -17, 16).ball('plain', 2.2, 1.4, 2.6, C2, side * 15.4, 37.4, -20, 14);
    for (const x of [-1.9, 1.9]) q.ball('plain', 0.5, 0.6, 0.6, 0x14181a, side * 15.4 + x, 39.3, -18, 8);
  }, 0, 20, -13);
  g.add(neck);
  g.userData.solids.push([0, 13, 0, 9, 13, 16], [side * 5, 33, -18, 6, 10, 5], [side * 12, 50, -24, 7, 11, 6]);
  let t = side;
  g.userData.tick = (dt: number): void => { t += dt; neck.rotation.y = Math.sin(t * 0.7) * 0.12; neck.rotation.x = Math.sin(t * 0.5) * 0.04; };
  return g;
}

/** The king. `userData`: head, jaw, tail, legs, arms, mouth; it faces the aircraft, along +z. */
export function makeRex(): THREE.Group {
  const g = new THREE.Group(), body = part((k) => {
    k.ball('plain', 7, 8, 12, HIDE, 0, 0, -2, 22).ball('plain', 5.8, 6, 9, BELLY, 0, -2.4, 0.6, 18).ball('plain', 5, 6.6, 6, HIDE, 0, 6, 7, 18);
    for (let i = 0; i < 7; i++) k.cyl('plain', 1.4, 0.1, 3, 0x3f4a2c, 0, 8.4 + Math.sin(i * 0.5) * 2.4, 8 - i * 3, 'y', 6);
  }, 0, 24, 0), legs: THREE.Group[] = [], arms: THREE.Group[] = [];
  const tail = part((k) => { for (let i = 0; i < 11; i++) k.ball('plain', 5.6 - i * 0.47, 5.2 - i * 0.45, 4.6, i % 2 ? HIDE : 0x5c683c, 0, i * 0.35, -i * 4.4, 14); }, 0, 1, -11);
  const head = part((k) => {
    k.ball('plain', 5, 4.4, 6.4, HIDE, 0, 1, 2, 20).ball('plain', 3.9, 3, 6.4, HIDE, 0, 0.3, 8.4, 18).box('plain', 2.6, 1.6, 3.4, 0x4c5a33, -3, 4.2, 4, 0, 0.3).box('plain', 2.6, 1.6, 3.4, 0x4c5a33, 3, 4.2, 4, 0, -0.3);
    for (const s of [-1, 1]) {
      k.ball('plain', 0.9, 1, 1, 0xf2c230, s * 3.9, 3.1, 5.6, 12).ball('plain', 0.35, 0.8, 0.5, 0x14110c, s * 4.4, 3.1, 6.2, 8);
      for (let i = 0; i < 6; i++) k.cyl('plain', 0.45, 0.05, 2.2, WHITE, s * (3.2 - i * 0.16), -2.6, 5 + i * 1.6, 'y', 6);
    }
    for (let i = -1; i <= 1; i++) k.cyl('plain', 0.45, 0.05, 2.2, WHITE, i * 1.5, -2.6, 14, 'y', 6);
  }, 0, 13, 12), jaw = part((k) => {
    k.ball('plain', 3.6, 1.7, 7, HIDE, 0, 0, 5.4, 16).ball('plain', 2.6, 0.9, 5.6, 0xb5524a, 0, 1.1, 5.4, 14);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.cyl('plain', 0.05, 0.4, 1.8, WHITE, s * (2.9 - i * 0.12), 1.6, 3 + i * 1.5, 'y', 6);
  }, 0, -2.6, 1), mouth = halo(6, 0xffb04a, 0);
  mouth.position.set(0, -1.6, 11);
  head.add(jaw, mouth);
  for (const s of [-1, 1]) {
    const leg = part((k) => { k.ball('plain', 3.8, 7, 5, HIDE, 0, -4, 0, 16).cyl('plain', 1.7, 2.4, 11, HIDE, 0, -12, -1.4, 'y', 12).box('plain', 5, 1.8, 7, 0x5c683c, 0, -20.6, 1.4); for (const x of [-1.6, 0, 1.6]) k.cyl('plain', 0.6, 0.05, 2.4, WHITE, x, -19.8, 5.8, 'z', 6); }, s * 6.2, -3, -2);
    const arm = part((k) => { k.cyl('plain', 0.8, 1.1, 5, HIDE, 0, -2, 1, 'y', 10).cyl('plain', 0.3, 0.05, 1.6, WHITE, -0.4, -5, 1.4, 'y', 6).cyl('plain', 0.3, 0.05, 1.6, WHITE, 0.4, -5, 1.4, 'y', 6); }, s * 5, 4, 11);
    body.add(leg, arm);
    legs.push(leg);
    arms.push(arm);
  }
  body.add(tail, head);
  g.add(body);
  Object.assign(g.userData, { body, head, jaw, tail, legs, arms, mouth });
  return g;
}

/** Wings of skin, eleven metres across. */
export function makePtero(scale = 1): THREE.Group {
  const g = part((k) => {
    k.ball('plain', 1.1, 1, 3, 0x9c6a48, 0, 0, 0, 12).ball('plain', 0.8, 0.8, 1.6, 0x9c6a48, 0, 0.7, 3.4, 10).cyl('plain', 0.55, 0.05, 4.4, 0xd9a650, 0, 0.6, 6.4, 'z', 8).cyl('plain', 0.6, 0.05, 3.4, 0xc0502f, 0, 1.6, 1.6, 'z', 6);
  }), wings = [-1, 1].map((s) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(([[0, 1.6], [3.6, 2.6], [8.6, 0.2], [5, -0.6], [2.4, -2], [0, -1.8]] as const).map(([x, y]) => new THREE.Vector2(x * s, y)))), new THREE.MeshLambertMaterial({ color: 0xc98a5a, side: THREE.DoubleSide }));
    m.rotation.x = Math.PI / 2;
    const h = new THREE.Group().add(m);
    g.add(h);
    return h;
  });
  let t = Math.random() * 9;
  g.scale.setScalar(scale);
  g.userData.tick = (dt: number): void => { t += dt * 7; wings[0].rotation.z = -Math.sin(t) * 0.55 - 0.1; wings[1].rotation.z = Math.sin(t) * 0.55 + 0.1; };
  return g;
}

/** Falling water: streaks, thin at the edges and frayed at the foot. */
let streaks: THREE.Texture | null = null;
function waterTexture(): THREE.Texture {
  if (streaks) return streaks;
  const c = document.createElement('canvas'), W = 128, H = 256, g = c.getContext('2d')!;
  c.width = W;
  c.height = H;
  for (let i = 0; i < 260; i++) {
    const u = (i * 0.618) % 1, x = u * W, edge = Math.min(u, 1 - u) * 2, y = (i * 83) % H, l = 50 + ((i * 37) % 90);
    g.fillStyle = `rgba(${225 + (i % 3) * 10},${240 + (i % 2) * 8},250,${(0.12 + 0.3 * edge) * (0.5 + (i % 5) / 8)})`;
    for (const q of [y, y - H]) g.fillRect(x, q, 1.5 + (i % 3) * 1.6 * edge, l);
  }
  streaks = new THREE.CanvasTexture(c);
  streaks.wrapT = THREE.RepeatWrapping;
  streaks.colorSpace = THREE.SRGBColorSpace;
  return streaks;
}
/** One sheet of it, `h` high from the ground up. */
function sheet(h: number, w: number): THREE.Mesh {
  const map = waterTexture().clone(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  map.repeat.y = h / 34;
  m.userData.run = (dt: number): void => { map.offset.y = (map.offset.y + dt * 0.95) % 1; };
  return m;
}
/** Water coming down a cliff; `side` is the side of the valley that it is on. */
export function makeFalls(h: number, w: number, side: number): THREE.Group {
  const g = new THREE.Group(), all = [sheet(h, w), sheet(h * 0.96, w * 0.6)], foam = new THREE.Group();
  all[1].position.set(-side * 1.2, 0, 1);
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(2.2 + (i % 3), 12, 9), new THREE.MeshLambertMaterial({ color: 0xeef7fa, transparent: true, opacity: 0.5, depthWrite: false }));
    m.position.set((i / 8 - 0.5) * w, 0.6, 2 + (i % 2) * 2);
    foam.add(m);
  }
  const turn = new THREE.Group().add(...all, foam);
  turn.rotation.y = -side * 0.75;
  g.add(turn);
  let t = 0;
  g.userData.tick = (dt: number): void => { t += dt; all.forEach((m) => (m.userData.run as (dt: number) => void)(dt)); foam.children.forEach((m, i) => m.scale.setScalar(1 + 0.2 * Math.sin(t * 6 + i * 2))); };
  return g;
}

/** A giant of the forest that has come down right across the valley, `y` above the ground. */
export function makeTrunk(half: number, y: number): THREE.Group {
  const k = new Things();
  for (let i = 0; i < 7; i++) k.cyl('planks', 3.9 - i * 0.22, 4.1 - i * 0.22, (half * 2) / 7 + 0.6, pick(TRUNK, i), -half + ((i + 0.5) * half * 2) / 7, y + Math.sin(i * 0.9) * 0.5, 0, 'x', 14);
  for (let i = 0; i < 13; i++) k.ball('plain', 3 + (i % 3), 0.9, 2.6, pick([0x55803c, 0x6c9444, 0x476e36], i), -half * 0.9 + i * half * 0.15, y + 3.3, (i % 2) - 0.5, 10);
  for (let i = 0; i < 9; i++) { const x = -half * 0.8 + i * half * 0.2, l = 3 + (i * 7) % 6; k.cyl('plain', 0.18, 0.12, l, 0x4f7a3c, x, y - 3 - l / 2, (i % 3) - 1, 'y', 5).ball('plain', 0.8, 0.5, 0.8, 0x6c9444, x, y - 3 - l, (i % 3) - 1, 7); }
  for (const x of [-half * 0.55, half * 0.2, half * 0.6]) k.box('planks', 1, 7, 1, TRUNK[0], x, y + 2, -1, 0.4, x > 0 ? -0.6 : 0.6);
  k.note(0, y, 0, half, 3.8, 3.6);
  return k.done(true);
}

// ---------------------------------------------------------------- the air race

/** A pylon; the arrow says on which side of it to pass, and the ring where the fastest line runs. */
export function makePylon(n: number): THREE.Group {
  const k = new Things();
  for (let i = 0; i < 6; i++) k.cyl('plain', 2.2 - i * 0.2, 2 - i * 0.2, 6, i % 2 ? WHITE : 0xd9632f, 0, 3 + i * 6, 0, 'y', 16);
  k.cyl('plain', 3.4, 3.4, 5, 0xd9632f, 0, 38, 0, 'y', 18).note(0, 20, 0, 1.6, 20, 1.6);
  const g = k.done(true), a = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(([[0, 2], [7, 2], [7, 5], [13, 0], [7, -5], [7, -2], [0, -2]] as const).map(([x, y]) => new THREE.Vector2(x, y)))), glow(n % 8 === 0 ? 0x6fe07a : GOLD)), r = ring(7, 1, GOLD);
  a.position.set(4, 32, 0);
  r.position.x = 8;
  g.add(a, r);
  return g;
}

// ---------------------------------------------------------------- by night

/** A radar and the ring it can see in, which shrinks for those who fly low. `userData.see(radius, seen)`. */
export function makeRadar(): THREE.Group {
  const k = new Things();
  k.box('plain', 9, 3.4, 13, 0x4c5a48, 0, 1, 0).box('plain', 4, 3, 4, 0x3a4638, 0, 4.4, 3);
  for (const z of [-4, 0, 4]) for (const x of [-1, 1]) k.cyl('plain', 1.2, 1.2, 0.8, DARK, x * 4.4, 1.2, z, 'x', 12);
  const g = k.done(), dish = part((q) => { q.cyl('metal', 0.5, 0.5, 3, STEEL, 0, 0, 0).add('metal', new THREE.SphereGeometry(6, 20, 8, 0, 7, 0, 0.9), STEEL, 0, 5, -5, 1.4); }, 0, 7, -1);
  const edge = ring(1, 0.012, 0x6fe0c8, 0.95), fill = new THREE.Mesh(new THREE.CircleGeometry(1, 56), new THREE.MeshBasicMaterial({ color: 0x2f9f8f, transparent: true, opacity: 0.13, depthWrite: false })), sweep = new THREE.Mesh(new THREE.CircleGeometry(1, 20, 0, 0.7), new THREE.MeshBasicMaterial({ color: 0x7fffe0, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }));
  for (const m of [fill, sweep]) { m.rotation.x = -Math.PI / 2; m.position.y = 0.5; }
  const eye = new THREE.Group().add(edge, fill, sweep);
  g.add(dish, eye);
  g.userData.tick = (dt: number): void => { dish.rotation.y += dt * 1.8; sweep.rotation.z += dt * 1.8; };
  g.userData.see = (r: number, seen: boolean): void => {
    eye.scale.set(r, 1, r);
    for (const m of [edge, fill, sweep]) (m.material as THREE.MeshBasicMaterial).color.setHex(seen ? 0xff5a3c : 0x4fc9b4);
  };
  return g;
}

/** A searchlight. `userData.aim(x)` turns it to that place on the sky; the beam goes all the way up. */
export function makeLamp(): THREE.Group {
  const g = part((k) => { k.cyl('plain', 2.4, 2.4, 1, 0x4c5a48, 0, 0.5, 0, 'y', 16).cyl('metal', 2, 2.2, 3, STEEL, 0, 3, 0, 'y', 16); }), beam = new THREE.Group();
  beam.add(new THREE.Mesh(new THREE.CylinderGeometry(6, 1.6, 110, 20, 1, true).translate(0, 55, 0), new THREE.MeshBasicMaterial({ color: 0xdfeefa, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false })));
  beam.add(new THREE.Mesh(new THREE.CylinderGeometry(3.2, 0.9, 110, 16, 1, true).translate(0, 55, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, fog: false })));
  beam.position.y = 3;
  g.add(beam);
  g.userData.beam = beam;
  return g;
}

/** What is to be bombed, with a ring round it that turns green when a bomb would strike. */
export function makeMark(i: number): THREE.Group {
  const k = new Kit(), g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  if (i % 2) k.box('stone', 12, 5, 12, 0x8a8a80, 0, 0, 0).box('stone', 8, 3, 8, 0x76766c, 0, 5, 0).box('lit', 2, 1, 0.2, 0xffffff, 2, 3, 6.1);
  else k.box('plain', 8, 3, 14, 0x5a6650, 0, 1, 0).cyl('metal', 1, 1, 12, 0x9aa3a0, -2, 6, 0, 'z', 12).cyl('metal', 1, 1, 12, 0x9aa3a0, 2, 6, 0, 'z', 12);
  g.add(k.build());
  for (const [a, b] of [[10.4, 12], [6, 6.8]]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 44), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.45;
    g.add(m);
  }
  g.userData.paint = [mat];
  return g;
}

/** A radio mast with a red lamp, in the way of anybody low. */
export function makeMast(h: number): THREE.Group {
  const k = new Things();
  for (let i = 0; i < 4; i++) k.box('metal', 0.5, h, 0.5, 0x8c5a4a, (i % 2 ? 1 : -1) * 1.4, 0, (i < 2 ? 1 : -1) * 1.4);
  for (let y = 4; y < h; y += 4) k.box('metal', 3.2, 0.4, 3.2, y % 8 ? 0xc9c2b4 : RED, 0, y, 0);
  k.note(0, h / 2, 0, 1.6, h / 2, 1.6);
  const g = k.done(true), r = halo(6, 0xff3b2a, 0.9);
  r.position.y = h + 1;
  g.add(r);
  let t = h;
  g.userData.tick = (dt: number): void => { t += dt; r.visible = t % 1.4 < 0.8; };
  return g;
}

/** Power lines across the way: over them or under them. */
export function makeWires(y: number): THREE.Group {
  const k = new Things(), W = 230;
  for (let x = -W; x <= W; x += 92) {
    for (const s of [-1, 1]) k.box('metal', 0.6, y + 5, 0.6, 0x77807f, x + s * 1.8, 0, 0, 0, s * 0.06);
    k.box('metal', 12, 0.6, 0.6, 0x77807f, x, y + 2, 0).box('metal', 9, 0.6, 0.6, 0x77807f, x, y - 1.6, 0);
    k.note(x, y / 2, 0, 2.2, y / 2 + 2, 1.4);
    if (x < W) for (const q of [-5, 0, 5]) for (let i = 0; i < 8; i++) {
      const a = i / 8, b = (i + 1) / 8, sag = (u: number): number => y + 1.8 - (1 - (2 * u - 1) ** 2) * 3, l = 92 / 8;
      k.box('plain', l, 0.22, 0.22, 0xaab4b8, x + q + (a + b) * 46, (sag(a) + sag(b)) / 2, 0, 0, Math.atan2(sag(b) - sag(a), l));
    }
    k.ball('plain', 1, 1, 1, 0xd9632f, x + 46, y - 1.2, 0, 10);
  }
  k.note(0, y + 0.6, 0, W, 1.7, 1);
  return k.done(true);
}

// ---------------------------------------------------------------- the Pacific

/** The mountain across the bay, on the morning of 2 September 1945. */
export function makeFuji(): THREE.Group {
  const pts: [number, number][] = [[230, 0], [186, 12], [150, 24], [120, 39], [96, 54], [76, 71], [58, 88], [43, 104], [30, 120], [20, 128], [12, 126]], g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40).toNonIndexed(), p = g.getAttribute('position'), col = new Float32Array(p.count * 3), haze = new THREE.Color(0xc3d3df), a = new THREE.Color(0x7d95ab), b = new THREE.Color(0xf4f8fb), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = Math.atan2(p.getX(i), p.getZ(i));
    c.copy(haze).lerp(a, THREE.MathUtils.smoothstep(p.getY(i), 18, 70) * (0.88 + 0.12 * Math.sin(x + 2))).lerp(b, THREE.MathUtils.smoothstep(p.getY(i) + Math.sin(x * 9) * 9, 74, 92));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  // It stays on the horizon, so the haze is painted on.
  return new THREE.Group().add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0, depthWrite: false })));
}

// ---------------------------------------------------------------- the savanna

export type Beast = 'elephant' | 'giraffe' | 'zebra' | 'lion' | 'rhino' | 'flamingo';
/** One animal, facing +z. */
function beast(what: Beast, k: Kit, small: boolean): void {
  const legs = (c: number, x: number, z: number, h: number, r: number): void => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('plain', r, r * 1.1, h, c, a * x, h / 2, b * z, 'y', 9); };
  if (what === 'elephant') {
    const c = 0x85807c;
    legs(c, 1.5, 2, 3.4, 0.75);
    k.ball('plain', 2.7, 2.6, 3.8, c, 0, 4.9, 0, 18).ball('plain', 1.7, 1.8, 1.7, c, 0, 6.2, 4, 14).box('plain', 2.8, 3, 0.3, 0x77726e, -2.5, 4.6, 3.6, 0.5).box('plain', 2.8, 3, 0.3, 0x77726e, 2.5, 4.6, 3.6, -0.5);
    for (let i = 0; i < 5; i++) k.ball('plain', 0.62 - i * 0.06, 0.8, 0.6 - i * 0.05, c, 0, 5.4 - i * 1.05, 5.6 + Math.sin(i * 0.7) * 0.5, 9);
    if (!small) for (const s of [-1, 1]) k.cyl('plain', 0.24, 0.05, 2.8, WHITE, s * 0.9, 4.6, 6.4, 'z', 8);
  } else if (what === 'giraffe') {
    const c = 0xd9a24e;
    legs(0xcf9a4a, 0.9, 1.6, 5, 0.34);
    k.ball('plain', 1.5, 1.6, 2.8, c, 0, 6.2, 0, 14);
    for (let i = 0; i < 7; i++) k.ball('plain', 0.8 - i * 0.05, 1, 0.8 - i * 0.05, i % 2 ? 0xa8683a : c, 0, 7.2 + i * 1.05, 2.2 + i * 0.4, 9);
    k.ball('plain', 0.65, 0.65, 1.3, c, 0, 14.4, 5.6, 10);
    for (let i = 0; i < 10; i++) k.ball('plain', 0.5, 0.5, 0.5, 0x94552e, (i % 2 ? 1 : -1) * 1.15, 5.8 + (i % 3) * 0.6, -2 + i * 0.42, 6);
  } else if (what === 'zebra') {
    legs(WHITE, 0.6, 1.2, 2, 0.24);
    for (let i = 0; i < 9; i++) k.ball('plain', 0.95 - Math.abs(i - 4) * 0.06, 1 - Math.abs(i - 4) * 0.05, 0.42, i % 2 ? 0x26282a : WHITE, 0, 2.7, -1.8 + i * 0.45, 12);
    for (let i = 0; i < 4; i++) k.ball('plain', 0.42, 0.6, 0.42, i % 2 ? 0x26282a : WHITE, 0, 3.3 + i * 0.45, 2 + i * 0.3, 8);
    k.ball('plain', 0.4, 0.42, 0.9, WHITE, 0, 4.9, 3.6, 9).ball('plain', 0.32, 0.32, 0.4, 0x26282a, 0, 4.8, 4.3, 8);
  } else if (what === 'lion') {
    const c = 0xd0a05a;
    legs(c, 0.6, 1.3, 1.5, 0.32);
    k.ball('plain', 0.95, 0.95, 2.1, c, 0, 2.1, 0, 12).ball('plain', small ? 0.8 : 1.4, small ? 0.8 : 1.45, small ? 0.7 : 0.9, small ? c : 0x7d4a26, 0, 3, 2, 12).ball('plain', 0.8, 0.8, 0.8, c, 0, 3, 2.6, 10).cyl('plain', 0.14, 0.14, 2.4, c, 0, 2, -3, 'z', 6).ball('plain', 0.3, 0.3, 0.5, 0x7d4a26, 0, 2, -4.2, 6);
  } else if (what === 'rhino') {
    const c = 0x8f8b86;
    legs(c, 1.1, 1.7, 2, 0.55);
    k.ball('plain', 1.8, 1.7, 3, c, 0, 3, 0, 16).ball('plain', 1, 1, 1.8, c, 0, 2.7, 3.4, 12).cyl('plain', 0.4, 0.04, 2, 0xd9d2c0, 0, 4, 4.8, 'y', 8).cyl('plain', 0.3, 0.04, 1, 0xd9d2c0, 0, 3.9, 3.8, 'y', 8);
  } else {
    for (const s of [-1, 1]) k.cyl('plain', 0.1, 0.1, 2.4, 0xe07a86, s * 0.25, 1.2, 0, 'y', 5);
    k.ball('plain', 0.65, 0.65, 1.1, 0xf29aa4, 0, 2.8, 0, 9).cyl('plain', 0.14, 0.14, 2, 0xf29aa4, 0, 4, 0.9, 'y', 6).ball('plain', 0.26, 0.26, 0.5, 0xf29aa4, 0, 5, 1.1, 7).box('plain', 0.16, 0.2, 0.4, 0x26282a, 0, 4.8, 1.6);
  }
}
/** A herd of them. `userData.run(dt)` sends them away; `userData.paint` is the ring round them. */
export function makeHerd(what: Beast, seed: number): THREE.Group {
  const g = new THREE.Group(), n = { elephant: 6, giraffe: 5, zebra: 11, lion: 5, rhino: 3, flamingo: 34 }[what], wide = { elephant: 16, giraffe: 15, zebra: 15, lion: 9, rhino: 10, flamingo: 17 }[what], all: THREE.Group[] = [];
  const kinds = [false, true].map((small) => { const k = new Kit(); beast(what, k, small); return k.build(); });
  for (let i = 0; i < n; i++) {
    const small = i % 4 === 3, one = kinds[+small].clone(), a = i * 2.4 + seed, q = wide * Math.sqrt((i + 0.4) / n);
    one.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.userData.shared = true; });
    one.position.set(Math.cos(a) * q, what === 'flamingo' ? 0.1 : 0, Math.sin(a) * q);
    one.rotation.y = seed + Math.sin(i * 3) * 0.9;
    one.scale.setScalar((small ? 0.6 : 1) * 1.35);
    all.push(one);
    g.add(one);
  }
  if (what === 'flamingo') {
    const pool = new THREE.Mesh(new THREE.CircleGeometry(27, 40), new THREE.MeshLambertMaterial({ color: 0x5fa3b4, emissive: 0x12303a, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.3;
    pool.scale.x = 1.4;
    g.add(pool);
  } else if (seed % 2) g.add(makeAcacia(wide + 5, seed));
  const r = ring(wide + 6, 1, GOLD, 0.85);
  r.position.y = 0.6;
  g.add(r);
  let t = seed, ran = 0;
  g.userData.tick = (dt: number): void => { t += dt; if (!ran) all.forEach((o, i) => { o.rotation.y += Math.sin(t * 0.8 + i * 2) * 0.1 * dt; }); };
  g.userData.run = (dt: number): void => {
    ran += dt;
    all.forEach((o, i) => {
      const a = Math.atan2(o.position.x, o.position.z), v = (what === 'elephant' || what === 'rhino' ? 12 : 21) * Math.min(1, ran * 2);
      o.rotation.y = a;
      o.position.x += Math.sin(a) * v * dt;
      o.position.z += Math.cos(a) * v * dt - 8 * dt;
      o.position.y = what === 'flamingo' ? ran * (5 + (i % 5)) : Math.abs(Math.sin(ran * 9 + i)) * 0.8;
    });
  };
  g.userData.paint = [r.material];
  g.userData.wide = wide;
  return g;
}
/** The flat-topped tree of the plains. */
export function makeAcacia(x: number, seed: number): THREE.Group {
  const k = new Kit();
  k.cyl('planks', 1, 0.6, 9, 0x6d5138, 0, 4.4, 0, 'y', 9);
  for (let i = 0; i < 5; i++) k.box('planks', 0.5, 6, 0.5, 0x6d5138, Math.cos(i * 1.26) * 2, 7, Math.sin(i * 1.26) * 2, -i * 1.26, -0.7).ball('plain', 4.6, 1.1, 4.6, pick([0x6f8a3c, 0x829a48], i), Math.cos(i * 1.26 + seed) * 4.4, 12 + (i % 2) * 0.7, Math.sin(i * 1.26 + seed) * 4.4, 12);
  k.ball('plain', 5.4, 1.5, 5.4, 0x7a9444, 0, 13, 0, 14);
  const g = k.build();
  g.position.x = x;
  return g;
}

// ---------------------------------------------------------------- the circus

/** A barn with both doors open, wide enough for a brave pilot. */
export const BARN = { w: 14, h: 17 };
export function makeBarn(color: number): THREE.Group {
  const k = new Things(), { w, h } = BARN, d = 17;
  for (const s of [-1, 1]) {
    k.hard('planks', 1.6, h + 3, d * 2, color, s * (w + 0.8), 0, 0);
    for (const z of [-d, d]) k.box('planks', 1.2, h, 0.5, WHITE, s * (w - 0.4), 0, z).box('planks', 6.5, h - 1, 0.6, color, s * (w + 5), 0.4, z, s * (z > 0 ? 0.35 : -0.35));
  }
  k.gable('planks', w * 2 + 3.2, d * 2, 9, 0x4c4f52, 0, h + 3, 0);
  for (const z of [-d, d]) k.gableWall('planks', w * 2 + 3.2, 0.6, 9, color, 0, h + 3, z).box('planks', w * 2, 3, 0.7, color, 0, h, z).box('planks', w * 2, 0.8, 0.9, WHITE, 0, h, z).box('planks', 5, 4, 0.9, WHITE, 0, h + 4, z).box('plain', 4, 3, 1, DARK, 0, h + 4.5, z);
  k.note(0, h + 6, 0, w + 1, 5.4, d);
  return k.done(true);
}

/** A flag on a pole, for a wingtip to carry off. `userData.flag`. */
export function makeFlag(y: number, color: number): THREE.Group {
  const k = new Things();
  k.cyl('planks', 0.4, 0.3, y + 2, WHITE, 0, y / 2 + 1, 0, 'y', 10).ball('metal', 0.8, 0.8, 0.8, GOLD, 0, y + 2.4, 0).note(0, y / 2, 0, 0.1, y / 2 + 1, 0.4);
  const g = k.done(), flag = new THREE.Group();
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2, 8, 1), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.25 })), p = m.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.1) * 0.6);
    m.position.set(s * 3.8, y, 0);
    flag.add(m);
  }
  const r = ring(9, 0.8, color, 0.8);
  g.add(flag, r);
  let t = y;
  g.userData.tick = (dt: number): void => { t += dt; flag.rotation.y = Math.sin(t * 3) * 0.16; };
  g.userData.flag = flag;
  return g;
}

/** Three balloons on a string. */
export function makeBalloons(y: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  [[-3.4, 0], [3.4, 0.6], [0, 4]].forEach(([x, dy], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 14), new THREE.MeshLambertMaterial({ color: pick([RED, GOLD, TEAL, 0x2f6f9f, GREEN], i + seed), emissive: 0x201510 }));
    m.scale.y = 1.15;
    m.position.set(x, y + dy, 0);
    g.add(m);
  });
  g.add(part((k) => { k.cyl('plain', 0.12, 0.12, y, 0xe8e2d2, 0, y / 2 - 1, 0, 'y', 5).box('planks', 3, 1.6, 3, OAK, 0, 0, 0); }));
  return g;
}

/** Track for the train, along the way. */
export function makeTrack(): THREE.Group {
  const k = new Kit();
  k.box('stone', 16, 0.5, 240, 0x8c8478, 0, 0, 0);
  for (const s of [-1, 1]) k.box('metal', 0.7, 0.7, 240, 0xa9b0b3, s * 5.6, 0.7, 0);
  for (let z = -117; z < 120; z += 6) k.box('planks', 15, 0.4, 2, 0x5d4632, 0, 0.45, z);
  return k.build();
}

// ---------------------------------------------------------------- seen from the side

/** The airship at the end of the side view, nose towards the player. */
export function makeRaider(): THREE.Group {
  const g = new THREE.Group(), ship = makeAirship();
  ship.rotation.y = Math.PI;
  ship.scale.setScalar(0.62);
  g.add(ship);
  return g;
}
/** What a wave leaves behind: more guns. */
export function makeBonus(): THREE.Group {
  const g = part((k) => { k.ball('plain', 2, 2, 2, GOLD, 0, 0, 0, 14).box('plain', 0.6, 2.4, 0.5, WHITE, 1.9, -1.2, 0).box('plain', 0.6, 0.6, 2.2, WHITE, 1.9, -0.3, 0); }), h = halo(5, 0xffd27a, 0.7);
  h.rotation.y = Math.PI / 2;
  g.add(h);
  g.userData.tick = (dt: number): void => { g.children[0].rotation.z += dt * 2; };
  return g;
}

/** Somewhere for the crowd to sit. */
export const makeStand = (): THREE.Group => { const g = new THREE.Group().add(makeGrandstand()); g.scale.setScalar(1.7); g.rotation.y = -Math.PI / 2; return g; };
/** A dark bomb, for the night. */
export const makeBombShape = (): THREE.Group => part((k) => { k.ball('plain', 0.7, 0.7, 2, 0x3a4246, 0, 0, 0, 12).box('plain', 1.6, 0.2, 0.8, 0x59646a, 0, -0.1, 1.8).box('plain', 0.2, 1.6, 0.8, 0x59646a, 0, -0.8, 1.8); });
/** The base at the end of the flight over Mars. */
export function makeBase(): THREE.Group {
  const k = new Kit(), g = new THREE.Group();
  for (const [x, z, r] of [[-40, 0, 13], [-22, -26, 9], [42, -10, 12], [26, -34, 8]]) k.ball('plain', r, r * 0.8, r, WHITE, x, 0, z, 24).box('lit', r * 0.7, 2, 0.4, 0xffffff, x, 2, z + r * 0.93).cyl('plain', r * 1.03, r * 1.03, 1.2, 0xd9632f, x, 0.6, z, 'y', 28);
  k.box('plain', 30, 0.4, 170, 0x6d4a3a, 0, 0, -20);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.ball('lit', 0.8, 0.8, 0.8, 0xffffff, s * 15, 1, 60 - i * 19, 8);
  g.add(k.build());
  return g;
}
/** A gun turret on the airship, looking forward along +z. */
export const makeTurret = (): THREE.Group => part((k) => {
  k.cyl('metal', 2.6, 3, 1.4, 0x59646a, 0, 0, 0, 'y', 18).ball('plain', 2.3, 2, 2.3, 0xb5473a, 0, 1, 0, 18).box('plain', 3.4, 0.5, 0.5, GOLD, 0, 1, 2.1);
  for (const s of [-1, 1]) k.cyl('metal', 0.32, 0.32, 5, DARK, s * 0.9, 1.1, 3.6, 'z', 10);
});
