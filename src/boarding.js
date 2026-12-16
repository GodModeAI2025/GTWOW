import { T, pi, mix, clamp, sin, cos } from "./art.js";
import { local, delta, ease } from "./motion.js";

// The origin of the rig is the horse. Motion is authored in the moving frame of the cart.
function position(actor, q, y, a) {
  actor.root.visible = true;
  actor.root.position.set(q.x, y, q.z);
  actor.root.rotation.y = -a;
}
const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), z: mix(a.z, b.z, u) });
const yaw = (a, b, u) => a + delta(b - a) * u;
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
export function seatOf(v, actor) {
  const rig = { x: v.x, z: v.z, a: v.a - (v.axle || 0) };
  const seat = local(rig, 0, v.wagon ? 2.12 : 0.02);
  const lift = v.wagon ? v.obj.carriage.position.y : v.obj.neck.position.y - 1.43;
  return { ...seat, y: (v.wagon ? 1.63 : 1.885) - 0.807 * actor.root.scale.y + lift, a: rig.a };
}
export function seated(v, actor, t, speed, style = {}, cast = 0) {
  const q = seatOf(v, actor);
  position(actor, q, q.y, q.a);
  actor.shadow.visible = false;
  actor.pose(v.phase, speed, true, cast, false, { ...style, clock: t, coach: v.wagon });
  if (v.wagon) {
    for (let j = 0; j < 2; j++) {
      if (cast > 0 && j) continue;
      const hand = local(q, j ? 0.33 : -0.33, -0.63);
      actor.reach(j, new T.Vector3(hand.x, 2.1, hand.z));
    }
  }
}
export function board(v, actor, leaving, collide) {
  const occupied = !leaving && v.wagon && !v.owned && !!v.driver;
  const start = actor.root.position.clone();
  const seatZ = v.wagon ? 2.12 : 0.02;
  const frame = { x: v.x, z: v.z, a: v.a - (v.axle || 0) };
  // Choose a reachable footboard and leave enough room for both people to land.
  let side = (start.x - v.x) * cos(frame.a) + (start.z - v.z) * sin(frame.a) < 0 ? -1 : 1;
  const span = v.wagon ? 1.62 : 1.05;
  const clear = (sign, x, z) => {
    let q = local(frame, sign * x, z);
    return !collide(q.x, q.z, 0.4);
  };
  function score(sign) {
    return (
      +clear(sign, span, seatZ) * 8 +
      +clear(sign, 1.95, seatZ - 0.3) * 2 +
      +clear(sign, 2.7, seatZ + 0.84) * 3 +
      +clear(sign, 3.54, seatZ + 1.23)
    );
  }
  if (score(-side) > score(side)) side *= -1;
  const at = (x, z) => local(frame, side * x, z);
  const landing = at(span + 0.24, seatZ - 0.2);
  const pull = at(v.wagon ? 1.29 : 0.94, seatZ - (occupied ? 0.29 : 0));
  const startZ = -(start.x - v.x) * sin(frame.a) + (start.z - v.z) * cos(frame.a);
  const via = at(Math.max(span, 1.2), Math.min(seatZ - 0.3, Math.max(-1.6, startZ)));
  const toSide = distance(start, via),
    path = toSide + distance(via, pull);
  const approach = leaving ? 0 : clamp(path / 6, 0.27, 1.08);
  const climb = occupied ? 1.06 : 0;
  const duration = approach + climb + (leaving ? 0.75 : v.wagon ? 0.82 : 0.74);
  const inboard = frame.a - (side * pi) / 2;
  const driver = occupied ? v.driver : null;
  const a0 = -actor.root.rotation.y;
  let elapsed = 0,
    passed = -10;
  const origin = at(0.92, seatZ);
  const landingX = clear(side, 2.85, seatZ + 1.05) ? 2.85 : 2.17;
  const landingZ = seatZ + 1.05;
  const away = at(landingX, landingZ);
  const end = at(landingX + 0.28, landingZ + 0.24);
  let outAngle = frame.a + side * 2.2;
  const action = {
    v,
    occupied,
    leaving,
    side,
    elapsed,
    duration,
    approach,
    driver,
    landing,
    origin,
    frame,
    at,
    step,
    away,
    end,
  };
  function step(dt, clock, beat) {
    elapsed = Math.min(duration, elapsed + dt);
    action.elapsed = elapsed;
    const time = elapsed - approach;
    const beatAt = (at, kind, point) => {
      if (passed < at && time >= at) beat(kind, point);
    };
    const arrive = ease(0, approach || 1, elapsed);
    const mount = ease(climb, climb + 0.76, time);
    const exit = ease(0, 0.69, time);
    const sit = leaving ? 1 - exit : mount;
    const seat = seatOf(v, actor);
    const pullBack = ease(0.17, 0.61, time);
    const recoil = sin(pi * ease(0.08, 0.84, time));
    const plant = sin(pi * ease(-0.14, 0.36, time));
    let q,
      y = 0,
      a,
      style = { clock, coach: v.wagon },
      speed = 0;
    if (leaving) {
      q = blend(seat, landing, exit);
      y = seat.y * (1 - ease(0.21, 0.62, time)) + 0.23 * sin(pi * exit);
      a = yaw(frame.a, frame.a + side * 1.35, ease(0, 0.52, time));
      style.duck = sin(pi * ease(0.44, 0.74, time)) * 0.85;
      style.kick = 0.48 * sin(pi * exit);
      beatAt(0.57, "land", landing);
    } else if (time < 0) {
      const n = arrive * path;
      q =
        n < toSide
          ? blend(start, via, n / toSide)
          : blend(via, pull, (n - toSide) / Math.max(path - toSide, 0.001));
      const heading = Math.atan2(pull.x - start.x, start.z - pull.z);
      a = yaw(yaw(a0, heading, ease(0, 0.34, arrive)), inboard, ease(0.3, 1, arrive));
      speed = Math.min(6, (path * 1.5) / approach) * sin(arrive * pi);
      style.duck = 0.5 * plant;
    } else if (occupied && time < climb) {
      // Plant one boot, reach to the shoulder, then pivot off the front of the running board.
      q = at(1.13 + 0.16 * (1 - ease(0, 0.16, time)) + 0.61 * pullBack, seatZ - 0.29 - 0.12 * recoil);
      y = 0.48 * sin(pi * ease(-0.02, 0.58, time));
      a = inboard - side * 0.73 * pullBack;
      style.duck = 0.47 * plant + 0.44 * sin(pi * ease(0.38, 0.78, time));
      style.pitch = -0.22 * plant + 0.34 * recoil;
      style.look = side * 0.19 * recoil;
    } else {
      let u = time - climb;
      const from = occupied ? at(1.74, seatZ - 0.29) : pull;
      q = blend(from, seat, ease(0.03, 0.72, u));
      y = seat.y * ease(0.02, 0.58, u) + 0.16 * sin(pi * ease(0.19, 0.72, u));
      a = yaw(occupied ? inboard - side * 0.73 : inboard, frame.a, ease(0.01, 0.7, u));
      style.kick = 0.58 * sin(pi * mount);
      style.pitch = -0.31 * sin(pi * mount);
      style.duck = 0.36 * sin(pi * ease(0.45, 0.82, u));
      beatAt(climb + 0.24, "board", q);
      beatAt(climb + 0.64, "seat", q);
    }
    position(actor, q, y, a);
    actor.pose(elapsed * 13, speed, false, 0, false, { ...style, seat: sit });
    actor.shadow.visible = y < 0.19;
    if (!leaving && time > climb && time < climb + 0.6) {
      const grip = at(v.wagon ? 0.87 : 0.43, seatZ - 0.32);
      actor.reach(
        side > 0 ? 0 : 1,
        new T.Vector3(grip.x, v.wagon ? 1.83 : 1.78, grip.z),
        sin(pi * ease(climb, climb + 0.6, time)),
      );
    }
    if (driver) {
      const slide = ease(0.09, 0.79, time),
        fall = ease(0.38, 0.91, time);
      const hit = sin(pi * ease(0.7, 1.28, time)),
        rise = ease(1.05, 1.61, time),
        stagger = ease(0.86, 1.86, time);
      const d = blend(at(landingX * slide, seatZ + 1.05 * slide * slide), end, stagger);
      const lift = seatOf(v, driver).y * (1 - fall) + 0.19 * sin(pi * slide);
      const twist = ease(-0.25, 0.25, time);
      const rot = frame.a + side * (0.58 * twist + 1.66 * slide);
      outAngle = rot;
      position(driver, d, lift, rot);
      driver.pose(elapsed * 9, stagger * 1.9, false, 0, false, {
        clock,
        coach: true,
        seat: 1 - ease(0.24, 0.81, time),
        alarm: sin(pi * ease(0.08, 1.37, time)) * 0.94,
        look: side * (twist - slide) * 0.98,
        bank: -side * 0.52 * sin(pi * slide),
        pitch: -0.76 * sin(pi * slide) - 0.43 * (1 - rise) * fall,
        duck: clamp(0.65 * hit + 0.42 * (1 - rise) * fall, 0, 1),
      });
      driver.shadow.visible = fall > 0.76;
      if (time < 0.65) {
        const grip = ease(-0.13, 0.14, time) * (1 - ease(0.44, 0.65, time));
        for (let j = 0; j < 2; j++) {
          const onJacket = driver.torsoPivot.localToWorld(
            new T.Vector3(side * 0.32, j ? 0.54 : 0.38, j ? 0.05 : -0.16),
          );
          actor.reach(j, onJacket, grip);
        }
      }
      beatAt(0.14, "grab", q);
      beatAt(0.49, "pull", q);
      beatAt(0.87, "fall", away);
      action.flee = { x: d.x, z: d.z, a: outAngle, age: 0, phase: 0 };
    }
    passed = time;
    return elapsed >= duration;
  }
  return action;
}
