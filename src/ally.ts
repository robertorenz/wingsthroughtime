import * as THREE from 'three';
import type { Target } from './hunter';
import type { War } from './war';

/** Somebody who has to get through, and whom the Martians want: a ship, a train, an aircraft. It may have a gun of its own. */

const { abs, atan2, exp, max, min, random, sign, sin } = Math;
const { clamp, damp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V();

export interface AllyPlan {
  /** As on the bar at the top, and as in the middle of a sentence. */
  name: string; short: string;
  mesh: THREE.Group;
  /** The turret, and where a shot leaves the barrel. */
  gun?: THREE.Group; muzzle?: V3;
  /** Where it is after so many metres, and how high its middle is over that. */
  path(s: number, out: V3): V3; mid: number;
  from: number; stop(act: number): number; pace: number;
  stacks?: readonly V3[]; smoke?: number;
  /** Where the bow cuts the water. */
  bow?: V3;
  /** Half its length. */
  half: number; way: 'sea' | 'rails' | 'air';
  /** Where one that walks stands to fire at it. */
  flank(s: number, slot: number, out: V3): V3;
  lost: string; won: string;
  /** What the heat-ray does to it in a second, in hundredths. */
  frail?: number;
  spin?(dt: number): void;
}

export class Ally {
  state: 'away' | 'here' | 'sinking' | 'sunk' = 'away';
  s: number; v: number; hp = 100; t = 0;
  readonly at = V();
  private next = 0; private p = V(); private q = V();

  constructor(private war: War, readonly plan: AllyPlan) { this.s = plan.from; this.v = plan.pace; plan.mesh.visible = false; plan.path(this.s, this.at).y += plan.mid; }
  get here(): boolean { return this.state === 'here'; }
  come(): void { this.state = 'here'; this.s = this.plan.from; this.hp = 100; }
  hurt(n: number): void { this.hp -= n; if (random() < n) this.war.puffs.add('fire', this.at.x + (random() - 0.5) * 12, this.at.y + 1, this.at.z + (random() - 0.5) * 50, 0, 9, 0, 1, 6, 14, 0xff9a40, 0.6); }

  run(dt: number): void {
    const { war, plan, p } = this, { mesh, gun } = plan; if (this.state === 'away' || this.state === 'sunk') return;
    mesh.visible = true; this.t += dt;
    if (this.state === 'here') {
      const stop = plan.stop(war.act), way = stop - this.s; this.v = damp(this.v, abs(way) < 30 ? 0 : sign(way) * plan.pace, 0.5, dt); this.s += this.v * dt;
      if (war.escort) war.world.bar(plan.name, this.hp / 100);
    }
    plan.path(this.s, p); plan.path(this.s + 6, A); plan.path(this.s - 6, this.q); A.sub(this.q);
    const yaw = atan2(-A.x, -A.z), climb = Math.atan2(A.y, Math.hypot(A.x, A.z)), down = this.state === 'sinking' ? min(1, this.t / (plan.way === 'air' ? 6 : 14)) : 0, sea = plan.way === 'sea';
    mesh.position.set(p.x, p.y - down * (sea ? 46 : plan.way === 'air' ? max(0, p.y - war.city.level(p.x, p.z)) * down : 3) + (sea ? sin(war.time * 0.7) * 0.3 : 0), p.z);
    mesh.rotation.set(sea ? down * 0.5 : climb - (plan.way === 'air' ? down * 0.7 : 0), yaw, sea ? down * 0.4 + sin(war.time * 0.5) * 0.012 : plan.way === 'air' ? down * 1.4 : down * 0.3, 'YXZ');
    this.at.set(p.x, mesh.position.y + plan.mid, p.z);
    plan.spin?.(dt);
    if (plan.stacks && random() < dt * 9) { A.copy(plan.stacks[Math.floor(random() * plan.stacks.length)]).applyEuler(mesh.rotation).add(mesh.position); war.puffs.add('smoke', A.x, A.y, A.z, 0, 8, 0, 6, 4, 24, plan.smoke ?? 0x2e2a28, 0.3); }
    if (plan.bow && abs(this.v) > 5 && random() < dt * 14) { const e = random() < 0.5 ? -1 : 1; A.set(e * plan.bow.x, 0, plan.bow.z).applyEuler(mesh.rotation).add(mesh.position); war.puffs.add('spray', A.x, -2, A.z, e * 6, 6, 0, 1, 2, 8, 0xb9c8ca); }
    if (this.state === 'sinking') { if (random() < dt * 3) war.blast(V(p.x + (random() - 0.5) * 14, this.at.y - 2, p.z + (random() - 0.5) * plan.half * 1.3), 1.4); if (down >= 1) { this.state = 'sunk'; if (plan.way !== 'rails') mesh.visible = false; war.blast(this.at.clone(), 3); } return; }
    if (this.hp <= 0) { this.state = 'sinking'; this.t = 0; war.world.bar(null, 0); war.world.say(plan.lost); war.blast(this.at.clone(), 4); return; }
    if (!gun || !plan.muzzle) return;
    let to: Target | null = null, near = 620; for (const t of war.targets) if (t.alive && !t.shut && t.big && t.name !== 'CYLINDER') { const d = t.at.distanceTo(this.at); if (d < near) { near = d; to = t; } }
    if (!to) return;
    const a = atan2(-(to.at.x - this.at.x), -(to.at.z - this.at.z)); gun.rotation.y += clamp(atan2(sin(a - yaw - gun.rotation.y), Math.cos(a - yaw - gun.rotation.y)), -dt, dt);
    if (war.time < this.next) return;
    this.next = war.time + 4.2; const from = plan.muzzle.clone().applyEuler(mesh.rotation).add(mesh.position), t = to, hit = random() < 0.62, end = t.at.clone().add(hit ? V() : V((random() - 0.5) * 70, 30, (random() - 0.5) * 70));
    war.world.sound('cannon', clamp(1.1 * exp(-this.at.distanceTo(war.world.at) / 420), 0.1, 1)); war.burst('fire', from, 9, 16, 0.6, 5, 12, 0xffa040, 1.5); war.burst('smoke', from, 9, 14, 2.6, 6, 22, 0xa8a090, 1.2); war.light(from, 180, 0xffb060, 2.4, 5);
    war.bolt(from, B.subVectors(end, from).normalize(), 620, true, 0); war.soon(from.distanceTo(end) / 620, () => { war.blast(end, 1.9); if (hit && t.alive && !t.shut) t.hit(t.soft ? 5 : 15, end); });
  }
}
