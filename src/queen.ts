import * as THREE from 'three';
import type { Target } from './hunter';
import { Walker, dials, heartGeometry, hoodGeometry, lungGeometry, petalGeometry, type Dials } from './scenery/martian';
import type { Boss, Ray, War } from './war';

/** The Queen of the Martians: five legs, five lungs along her rim, and a heart beneath her that is covered until they are gone. */

const { PI, abs, atan2, cos, exp, floor, hypot, max, min, random, sin } = Math;
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), GREEN = 0x7dff8a, H = 168, R = 46;
interface Lung { mesh: THREE.Mesh; d: Dials; target: Target; a: number }

export class Queen implements Boss {
  readonly walk = new Walker(H, R, 96, 5, 3.8);
  readonly girth = 105; readonly under = true;
  readonly core: Target; readonly rays: Ray[];
  private hood: THREE.Mesh; private d = dials(5); private hd = dials(4); private lungs: Lung[]; private heart: THREE.Mesh; private petals: THREE.Group[];
  private state: 'away' | 'rise' | 'walk' | 'open' | 'dying' | 'dead' = 'away'; private t = 0; private next = 0; private wide = 0;

  /** `way`: where she comes out, and then where she goes. */
  constructor(private war: War, private way: readonly (readonly [number, number])[]) {
    const { d, hd } = this, lung = lungGeometry(), petal = petalGeometry();
    this.hood = war.machine(hoodGeometry(true), d, R); this.heart = war.machine(heartGeometry(), hd, R); this.rays = [0, 1, 2].map((k) => war.makeRay(d, 22, k));
    this.petals = Array.from({ length: 5 }, () => { const g = new THREE.Group(), m = war.machine(petal, d, 1); m.visible = true; g.add(m); g.visible = false; g.scale.setScalar(R); war.city.root.add(g); return g; });
    this.lungs = Array.from({ length: 5 }, (_, i) => { const own = dials(4), l: Lung = { mesh: war.machine(lung, own, R), d: own, a: PI + (i - 2) * 1.2, target: war.aim('LUNG', 9.5, 20, true, (n, at) => this.hurtLung(l, n, at)) }; l.target.alive = false; l.target.plain = l.target.soft = true; return l; });
    this.core = war.aim('HER HEART', 12, 90, true, (n, at) => this.hurtHeart(n, at)); this.core.alive = false; this.core.soft = true;
  }
  get up(): boolean { return this.hood.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  get hub(): V3 { return this.walk.hood; }

  start(): void { const [x, z] = this.way[0]; this.state = 'rise'; this.t = 0; this.walk.place(x, z, PI); this.walk.risen = -0.3; for (const o of [this.hood, this.heart, ...this.petals, ...this.lungs.map((l) => l.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true; this.war.world.sound('howl', 1.2); }
  text(): string { const q = this; return q.state === 'open' ? 'SHOOT HER HEART FROM BELOW' : q.state === 'walk' ? `${q.lungs.filter((l) => l.target.alive).length} LUNGS LEFT` : q.state === 'rise' ? 'SHE IS RISING' : 'SHE IS FALLING'; }

  solid(p: V3, r: number, out: V3, deep: number): number {
    const { walk } = this; if (hypot(walk.at.x - p.x, walk.at.z - p.z) >= 220) return deep;
    for (const [a, b] of walk.bones) deep = bone(p, r, a, b, 3.6, out, deep);
    B.subVectors(p, walk.hood); const e = this.inHull(p); if (e < 1) { const k = (1 - e) * 24 + r; if (k > deep) { deep = k; out.copy(B).setY(B.y * 1.6).normalize(); } }
    return deep;
  }
  /** Less than 1 inside her hull. */
  private inHull(p: V3): number { const w = this.walk; B.subVectors(p, w.hood).applyQuaternion(Q.copy(w.tilt).invert()); return hypot(B.x / 46, B.y / (B.y > 0 ? 26 : 15), B.z / 57); }
  armour(p: V3, from: V3): boolean {
    if (this.walk.hood.distanceToSquared(p) < 90 * 90) for (let i = 0; i <= 2; i++) if (this.inHull(C.copy(from).lerp(p, i / 2)) < 1) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; }
    return false;
  }

  private hurtLung(l: Lung, n: number, _at: V3): void {
    const q = this, { war } = this; l.target.hp -= n; l.d.uFlash.value = 1; if (l.target.hp > 0) return;
    l.target.alive = false; l.d.uPower.value = 0; l.mesh.visible = false; war.blast(l.target.at.clone(), 2.8); war.jolt(0.4); war.world.sound('howl', 1.1); q.d.uHurt.value = min(0.8, q.d.uHurt.value + 0.16);
    const left = q.lungs.filter((k) => k.target.alive).length; war.world.earn(1500, left ? `💥 A LUNG IS GONE, ${left} LEFT  +1500` : '💥 SHE CANNOT BREATHE! HER HEART IS OPEN: GET UNDER HER  +1500', 'lungs');
    if (left === 3 || left === 1) { const out = A.subVectors(l.target.at, q.walk.hood).normalize().setY(0.3).clone(); for (let i = 0; i < 3; i++) war.hatch(l.target.at.clone().addScaledVector(out, 20 + i * 15), out); }
    if (!left) { q.state = 'open'; q.t = 0; Object.assign(q.core, { alive: true, shut: true }); war.drop(); }
  }
  private hurtHeart(n: number, _at: V3): void {
    const q = this, { war } = this; q.core.hp -= n; q.hd.uFlash.value = 1; q.d.uHurt.value = 0.5 + 0.5 * (1 - q.core.hp / q.core.max); if (q.core.hp > 0) return;
    q.core.alive = false; q.state = 'dying'; q.t = 0; war.world.bar(null, 0); war.world.sound('howl', 1.3); war.world.earn(10000, '👑 THE QUEEN IS FALLING!  +10 000', 'queens');
    q.walk.topple(1, 0.35); for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99);
  }
  run(dt: number): void {
    const q = this, { walk, war } = this, w = war.world, me = w.at; if (q.state === 'away') return;
    q.t += dt; q.d.uFlash.value = max(0, q.d.uFlash.value - dt * 6); q.hd.uFlash.value = max(0, q.hd.uFlash.value - dt * 6); for (const l of q.lungs) l.d.uFlash.value = max(0, l.d.uFlash.value - dt * 6);
    const living = q.state === 'walk' || q.state === 'open';
    if (q.state === 'rise') {
      walk.risen = lerp(-0.3, 1, smoothstep(q.t, 0, 9)); const a = random() * 7, r = 30 + random() * 40;
      for (let i = 0; i < 3; i++) war.puffs.add('spray', walk.at.x + sin(a + i * 2) * r, -2, walk.at.z + cos(a + i * 2) * r, sin(a) * 8, 26 + random() * 30, cos(a) * 8, 2.2, 7, 24, 0xa9bcc0);
      if (walk.risen < 0.9 && walk.risen > 0) for (let i = 0; i < 2; i++) { const b = random() * 7; war.puffs.add('spray', walk.hood.x + sin(b) * 46, walk.hood.y - 4, walk.hood.z + cos(b) * 54, sin(b) * 6, -4, cos(b) * 6, 1.6, 4, 12, 0xb9c8ca); }
      war.jolt(0.25 * exp(-me.distanceTo(walk.at) / 900)); if (random() < dt * 8) war.light(walk.at.clone().setY(20), 240, GREEN, 0.5, 4);
      if (q.t > 9.2) { q.state = 'walk'; for (const l of q.lungs) l.target.alive = true; w.say('👑 THE QUEEN! SHOOT THE FIVE AMBER LUNGS ON HER RIM'); w.sound('howl', 1.3); q.rays.forEach((r, i) => { r.next = war.time + 2 + i * 1.6; }); q.next = war.time + 9; }
    } else if (living) {
  const i = min(this.way.length - 1, 1 + floor(max(0, war.actTime - 9) / 42)), [x, z] = this.way[i], dx = x - walk.at.x, dz = z - walk.at.z, d = hypot(dx, dz), v = 9 * clamp(d / 40, 0, 1);
      walk.vel.x = damp(walk.vel.x, d > 5 ? (dx / d) * v : 0, 0.8, dt); walk.vel.z = damp(walk.vel.z, d > 5 ? (dz / d) * v : 0, 0.8, dt);
      const yaw = atan2(-(me.x - walk.at.x), -(me.z - walk.at.z)); walk.yaw += clamp(atan2(sin(yaw - walk.yaw), cos(yaw - walk.yaw)), -0.16 * dt, 0.16 * dt);
      const prey = war.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(walk.at) - b.at.distanceTo(walk.at))[0];
      const busy = q.rays.filter((r) => r.state !== 'idle' && r.prey === 'me').length; for (const r of q.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, walk.hood, r.k === 2 && war.ally?.here ? 'ship' : prey ?? war.city.landmarks[0]); break; }
      if (war.time > q.next && me.distanceTo(walk.hood) < 620) { q.next = war.time + (q.state === 'open' ? 6.5 : 8.5); const from = walk.hood.clone().add(A.set(0, 20, 0)), to = A.copy(me).addScaledVector(war.forward, war.speed * 1.2).sub(from).normalize().clone(), r = V(-to.z, 0, to.x).normalize(), u = r.clone().cross(to); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; war.bolt(from, D.copy(to).addScaledVector(r, sin(a) * 0.1).addScaledVector(u, cos(a) * 0.1).normalize(), 130); } w.sound('zap', 0.8); }
      if (q.state === 'open') { q.core.shut = q.t < 1.6; w.bar('HER HEART', q.core.hp / q.core.max); } else w.bar('THE QUEEN OF THE MARTIANS', q.lungs.reduce((n, l) => n + (l.target.alive ? l.target.hp / l.target.max : 0), 0) / 5);
      if (q.d.uHurt.value > 0.2 && random() < dt * 5) { const a = random() * 7; war.puffs.add('smoke', walk.hood.x + sin(a) * 40, walk.hood.y + 8, walk.hood.z + cos(a) * 46, 0, 9, 0, 5, 8, 36, 0x2c2825, 0.3); }
    } else if (q.state === 'dying') {
      walk.vel.set(0, 0, 0); q.d.uPower.value = max(0, 1.5 - q.t * 0.4) * (0.5 + random()); if (q.t > 2.6) walk.fallen = min(1, (q.t - 2.6) / 4.6);
      if (random() < dt * 8) { const a = random() * 7; war.blast(V(walk.hood.x + sin(a) * 44, walk.hood.y + (random() - 0.4) * 30, walk.hood.z + cos(a) * 52), 1.8 + random()); }
      if (walk.fallen >= 1) {
        q.state = 'dead'; q.d.uPower.value = 0; const p = walk.hood.clone(); war.blast(p, 7); war.light(p, 900, 0xd8ffb0, 5, 0.8); war.jolt(1);
        for (let i = 0; i < 70; i++) { const a = random() * 7, r = random() * 60; war.puffs.add('spray', p.x + sin(a) * r, 0, p.z + cos(a) * r, sin(a) * 26, 30 + random() * 50, cos(a) * 26, 3, 9, 30, 0xa9bcc0); } for (let i = 0; i < 4; i++) war.blaze(V(p.x + (random() - 0.5) * 60, 14, p.z + (random() - 0.5) * 60), 15, 60);
        war.soon(1.2, () => war.win());
      }
    }
    walk.step(dt, () => 0, (at) => war.thud(at, 2.4)); walk.bend(war.limbs.add);
    const on = (o: THREE.Object3D, x: number, y: number, z: number): V3 => { o.position.set(x, y, z).multiplyScalar(R).applyQuaternion(walk.tilt).add(walk.hood); o.quaternion.copy(walk.tilt); return o.position; };
    on(q.hood, 0, 0, 0);
    for (const l of q.lungs) { l.target.at.copy(on(l.mesh, sin(l.a) * 0.99, 0.1, cos(l.a) * 1.21)); l.target.vel.copy(walk.vel); l.d.uPower.value = 0.9 + 0.4 * sin(war.time * 4 + l.a); }
    q.wide = damp(q.wide, q.state === 'open' || q.state === 'dying' ? 1 : 0, 1.6, dt); q.core.at.copy(on(q.heart, 0, -0.56, 0)).add(A.set(0, -3, 0)); q.core.vel.copy(walk.vel); q.hd.uPower.value = q.state === 'open' ? 0.85 + 0.6 * sin(war.time * 5) ** 2 : 0.4;
    q.petals.forEach((p, i) => { const a = (i / 5) * PI * 2; on(p, sin(a) * 0.37, -0.63, cos(a) * 0.37); p.quaternion.multiply(Q2.setFromAxisAngle(A.set(0, 1, 0), a)).multiply(Q2.setFromAxisAngle(A.set(1, 0, 0), -q.wide * 1.9)); });
    q.rays.forEach((r, i) => war.runRay(r, dt, A.set((i - 1) * 0.62, -0.2, -1.16 + abs(i - 1) * 0.28).multiplyScalar(R).applyQuaternion(walk.tilt).add(walk.hood), walk.tilt, 22, living, q.d));
  }
}

/** A ball and a rod: how deep the one is in the other, if that is more than `deep`. */
export function bone(p: V3, r: number, a: V3, b: V3, thick: number, out: V3, deep: number): number {
  A.subVectors(b, a); const t = clamp(B.subVectors(p, a).dot(A) / A.lengthSq(), 0, 1); B.addScaledVector(A, -t); const d = B.length(), q = thick + r - d;
  if (q <= deep) return deep;
  out.copy(B).divideScalar(d || 1); return q;
}
