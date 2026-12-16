// Distances in game metres. Heading zero faces north, positive angles turn right.
import { clamp, mix, sin, cos } from "./art.js";

export const damp = (a, b, k, dt) => mix(a, b, -Math.expm1(-k * dt));
export const delta = (a) => Math.atan2(sin(a), cos(a));
export const follow = (a, b, k, dt) => a + delta(b - a) * -Math.expm1(-k * dt);
export function ease(a, b, x) {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}
const toward = (a, b, amount) => a + clamp(b - a, -amount, amount);
export function inertia() {
  return {
    vx: 0,
    vz: 0,
    speed: 0,
    yaw: 0,
    steering: 0,
    bank: 0,
    pitch: 0,
    axle: 0,
    reverseDelay: 0,
    impact: 0,
    gait: 0,
    travel: 0,
  };
}
export function local(v, x, z) {
  return { x: v.x + cos(v.a) * x - sin(v.a) * z, z: v.z + sin(v.a) * x + cos(v.a) * z };
}
// Resolve a running change of direction through planted steps rather than rotating the velocity vector.
export function run(p, m, dt, { forward, side, sprint, cam, dash, air, role, focus = null }, shove) {
  const input = Math.min(1, Math.hypot(forward, side)),
    bearing = cam + Math.atan2(side, forward || 1e-8);
  const reverse = forward < -0.05;
  const guarded = focus != null || reverse;
  const target = dash
    ? 22
    : input * (guarded ? (sprint ? 6.55 : 4.45) : sprint ? (role ? 8.21 : 9.05) : 5.42);
  const vx = sin(bearing) * target,
    vz = -cos(bearing) * target;
  const dx = vx - m.vx,
    dz = vz - m.vz,
    gap = Math.hypot(dx, dz);
  const stopping = target < m.speed || vx * m.vx + vz * m.vz < 0;
  const limit = dash ? 116 : air ? 13 : stopping ? 37 : sprint ? 26 : 31;
  const u = Math.min(1, (limit * dt) / Math.max(0.0001, gap));
  m.vx += dx * u;
  m.vz += dz * u;
  const prev = p.turn;
  if (input > 0.04 || dash || focus != null) {
    const step = delta((focus ?? (reverse ? cam : bearing)) - p.turn);
    p.turn += clamp(step * -Math.expm1(-18 * dt), -13 * dt, 13 * dt);
  }
  m.yaw = damp(m.yaw, delta(p.turn - prev) / dt, 11, dt);
  const beforeX = p.x,
    beforeZ = p.z;
  const distance = shove(p, m.vx * dt, m.vz * dt, 0.39);
  m.vx = (p.x - beforeX) / dt;
  m.vz = (p.z - beforeZ) / dt;
  const speed = distance / dt;
  m.pitch = damp(m.pitch, clamp(((speed - m.speed) / dt) * 0.004, -0.18, 0.15), 14, dt);
  m.bank = damp(m.bank, clamp(-m.yaw * speed * 0.006, -0.24, 0.24), 13, dt);
  m.speed = speed;
  m.travel += distance;
  const projection = m.vx * sin(p.turn) - m.vz * cos(p.turn);
  m.strafe = damp(m.strafe || 0, guarded ? side : 0, 12, dt);
  m.gait += (projection < -0.08 ? -1 : 1) * distance * mix(2.58, 1.98, ease(2, 9, speed));
  return distance;
}
// The horse leads. The cart trails on a shorter arc and its weight limits high-speed steering.
export function drive(p, m, dt, { forward, side, brake, dash, shoes, wagon }, collide) {
  const top = (wagon ? 12.4 : 15.5) * (shoes ? 1.2 : 1);
  let travel = 0;
  const steps = Math.ceil(dt * 100),
    h = dt / steps;
  m.impact = 0;
  for (let i = 0; i < steps; i++) {
    const prev = m.speed;
    m.steering = damp(m.steering, side, side ? (wagon ? 7.4 : 10.4) : 13, h);
    const fraction = Math.min(1, Math.abs(prev) / top);
    const turning = Math.abs(m.steering);
    const pace = top * (1 - (wagon ? 0.34 : 0.24) * turning ** 2);
    if (forward >= -0.04) m.reverseDelay = 0;
    if (brake || (forward < -0.04 && prev > 0.01)) {
      m.speed = toward(prev, 0, h * (brake ? 29 : 19));
      m.reverseDelay = 0.16;
    } else if (dash) {
      m.speed = toward(prev, 22, 82 * h);
    } else if (forward > 0.04) {
      const target = forward * pace;
      m.speed = toward(
        prev,
        target,
        h * (prev > target ? 13 : (wagon ? 10.7 : 15.4) * (1.14 - 0.41 * fraction)),
      );
    } else if (forward < -0.04) {
      m.reverseDelay -= h;
      m.speed = m.reverseDelay <= 0 ? toward(prev, forward * (wagon ? 3.2 : 3.85), h * 6) : 0;
    } else {
      m.speed = toward(prev, 0, h * ((wagon ? 4.7 : 7.8) + Math.abs(prev) * 0.42));
    }
    const lock = (wagon ? 2.16 : 2.86) * (1 - fraction * (wagon ? 0.41 : 0.34)) * (prev < -0.1 ? -1 : 1);
    m.yaw = damp(m.yaw, lock * m.steering, wagon ? 10 : 14, h);
    const turn = p.turn + m.yaw * h;
    const axle = wagon
      ? clamp(m.axle + m.yaw * h, -0.56, 0.56) * Math.exp(-h * (1.9 + Math.abs(prev) * 0.33))
      : 0;
    const d = m.speed * h;
    const x = p.x + sin(turn) * d,
      z = p.z - cos(turn) * d;
    // Sweep both ends. Allow turning away or backing out of a tight space.
    function blocked(x, z, a, joint) {
      if (collide(x, z, 0.63) || collide(x + sin(a) * 1.12, z - cos(a) * 1.12, 0.42)) return true;
      if (!wagon) return false;
      return [1.95, 3.55].some((offset) =>
        collide(x - sin(a - joint) * offset, z + cos(a - joint) * offset, 1.01),
      );
    }
    if (!blocked(x, z, turn, axle) || (blocked(p.x, p.z, p.turn, m.axle) && !collide(x, z, 0.65))) {
      p.turn = turn;
      m.axle = axle;
      p.x = x;
      p.z = z;
      travel += Math.abs(d);
      m.travel += d;
      m.gait += d * mix(1.76, 1.12, fraction);
    } else {
      if (!blocked(p.x, p.z, turn, axle)) {
        p.turn = turn;
        m.axle = axle;
      }
      m.impact = Math.max(m.impact, Math.abs(m.speed));
      m.speed = 0;
    }
    const thrust = clamp((m.speed - prev) / h, -24, 14);
    m.pitch = damp(m.pitch, thrust * 0.009, 9, h);
    m.bank = damp(m.bank, clamp(-m.yaw * m.speed * 0.017, -0.29, 0.29), 7.6, h);
  }
  return travel;
}
