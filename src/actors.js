import {
  T,
  pi,
  tau,
  sin,
  cos,
  clamp,
  mix,
  rnd,
  pick,
  range,
  group,
  mat,
  shape,
  box,
  plane,
  shade,
  ball,
  cyl,
  beam,
  meshGeo,
  quad,
  glow,
  bake,
  gold,
  brass,
  iron,
  wood,
  lightwood,
  dark,
  cream,
  teal,
  blue,
  sigil,
} from "./art.js";
const leather = 0x613326,
  boot = 0x412836,
  coal = 0x222033,
  bro = 0x98502a,
  skin = 0xe79a63,
  silver = 0xb7c5c6,
  dusk = 0x07404b;
export function person(scene, kind = "folk", hue) {
  let root = group(scene),
    body = group(root),
    chest = group(body, 0, 0.98, 0),
    legs = [],
    arms = [],
    hero = kind === "hero",
    red = kind === "mara",
    guard = kind === "guard",
    dwarf = kind === "brin",
    boss = kind === "voss",
    special = hero || red || guard || boss || dwarf;
  let cloth =
      hue ??
      (hero
        ? 0x08766d
        : red
          ? 0xa82d2c
          : guard
            ? 0x23488d
            : dwarf
              ? 0x8e4727
              : boss
                ? 0x442758
                : pick([0x447497, 0xc08637, 0x743742, 0x235851, 0x829342, 0x8963a2])),
    trim = guard ? silver : gold;
  let face = special ? skin : pick([0xbc693c, 0x8d492a, 0xe29d6b, 0xedab7e]),
    hair = red ? 0xb93814 : dwarf ? 0xd25819 : boss ? 0xc7c5ba : pick([boot, bro, wood, coal, 0xb87c39]);
  let shadow = shade(root, 0, 0, 2.1, 1.58);
  let coat = cyl(chest, cloth, 0, 0.05, 0, 0.24, 0.331, 0.44, 10);
  coat.scale.z *= 0.74;
  let torso = cyl(chest, hero ? leather : cloth, 0, 0.37, 0, 0.406, 0.23, 0.55, 10);
  torso.scale.z *= 0.65;
  ball(chest, hero ? boot : cloth, 0, 0.602, 0, 0.423, 0.216, 0.233, 1);
  for (let y of [0.107, 0.21]) {
    let b = cyl(chest, y < 0.2 ? leather : bro, 0, y, 0, 0.288, 0.29, 0.098, 12);
    b.scale.z *= 0.83;
  }
  box(chest, trim, 0, 0.147, -0.252, 0.18, 0.142, 0.042);
  box(chest, leather, 0, 0.147, -0.281, 0.104, 0.081, 0.015);
  beam(chest, boot, -0.312, 0.631, -0.153, 0.216, 0.181, -0.224, 0.076, 0.059, 6);
  if (special) {
    for (let i of [-1, 1]) {
      let a = group(chest, i * 0.314, 0.087, 0.033, i * -0.22);
      box(a, leather, 0, 0, 0, 0.196, 0.236, 0.311);
      box(a, bro, 0, 0.056, 0, 0.207, 0.158, 0.326);
      ball(a, trim, i * 0.118, 0.054, 0, 0.021, 0.033, 0.031);
      ball(chest, trim, i * 0.242, 0.612, -0.192, 0.072, 0.089, 0.062, 1);
    }
  }
  cyl(chest, face, 0, 0.754, 0, 0.13, 0.17, 0.266);
  let head = group(chest, 0, 0.921, -0.031);
  ball(head, face, 0, 0, -0.038, 0.232, 0.285, 0.232, 1);
  ball(head, face, 0, -0.047, -0.264, 0.053, 0.064, 0.071);
  for (let i of [-1, 1]) {
    ball(head, coal, 0.091 * i, 0.018, -0.255, 0.039, 0.023, 0.016, 1);
    box(head, hair, i * 0.105, 0.079, -0.253, 0.137, 0.031, 0.023).rotation.z = i * 0.22;
    ball(head, face, i * 0.226, -0.012, 0, 0.052, 0.084, 0.06);
    if (red) beam(head, skin, i * 0.207, 0, 0, i * 0.412, 0.143, 0.057, 0.086, 0.004);
  }
  if (hero || dwarf || boss) ball(head, hair, 0, -0.152, -0.112, 0.215, dwarf ? 0.283 : 0.148, 0.178, 1);
  if (hero) {
    let hood = group(head, 0, 0, 0.02);
    ball(hood, 0x09655f, 0, 0.085, 0.056, 0.335, 0.329, 0.328, 2, "hide");
    beam(hood, 0x075055, 0, 0.01, 0.177, 0, -0.145, 0.414, 0.249, 0.054, 8);
    for (let i of [-1, 1]) {
      ball(hood, 0x095353, i * 0.245, -0.04, -0.089, 0.099, 0.289, 0.227, 1).rotation.z = i * 0.14;
      beam(hood, brass, 0, 0.261, -0.217, i * 0.214, 0.109, -0.285, 0.022, 0.02);
      beam(hood, gold, i * 0.214, 0.109, -0.285, i * 0.247, -0.17, -0.223, 0.022, 0.02);
    }
    for (let side of [-1, 1]) {
      let prev = null;
      for (let i = 0; i < 10; i++) {
        let ang = i * 0.266 - 0.95,
          pt = [side * 0.243, 0.089 + 0.23 * sin(ang), 0.056 + 0.237 * cos(ang)];
        if (prev) beam(hood, 0x6a825b, ...prev, ...pt, 0.008, 0.008, 5);
        prev = pt;
      }
    }
    ball(hood, 0x0b8179, 0, 0.25, -0.086, 0.278, 0.141, 0.23, 2, "hide");
  } else if (guard) {
    cyl(head, iron, 0, 0.143, 0, 0.195, 0.303, 0.319, 8);
    cyl(head, trim, 0, 0.021, 0, 0.321, 0.309, 0.081, 8);
    box(head, iron, 0, -0.01, -0.261, 0.061, 0.274, 0.063);
    ball(head, 0xd53527, 0, 0.386, 0.092, 0.068, 0.134, 0.29, 1);
  } else {
    ball(head, hair, 0, 0.118, 0.049, 0.272, 0.235, 0.256, 1);
    for (let i of [-1, 1]) ball(head, hair, i * 0.203, 0.108, -0.13, 0.061, 0.168, 0.113, 1);
    if (red) {
      for (let j = 0; j < 7; j++)
        ball(
          head,
          j % 2 ? 0xa32a0d : 0xc84913,
          sin(j * 2.7) * 0.043,
          0.08 - j * 0.104,
          0.256 + j * 0.038,
          0.17 - 0.012 * j,
          0.132,
          0.115,
          1,
        );
      cyl(head, trim, 0, -0.591, 0.51, 0.081, 0.066, 0.082, 8);
    } else if (dwarf) {
      for (let i of [-1, 1]) {
        ball(head, brass, i * 0.139, 0.146, -0.173, 0.137, 0.137, 0.073, 1);
        ball(head, teal, i * 0.139, 0.146, -0.218, 0.1, 0.1, 0.067, 1);
      }
    } else if (!boss && rnd() < 0.6) {
      cyl(head, cloth, 0, 0.24, 0, 0.13, 0.315, 0.24);
      cyl(head, boot, 0, 0.138, 0, 0.394, 0.387, 0.058);
    }
  }
  let scarf = ball(chest, hero ? dusk : guard ? blue : cloth, 0, 0.691, 0, 0.439, 0.163, 0.325, 1);
  scarf.rotation.z = 0.08;
  if (special) {
    for (let j = 0; j < 2; j++) {
      let collar = cyl(chest, j === 0 ? trim : cloth, 0, 0.675 + j * 0.041, 0, 0.45, 0.385, 0.074, 12);
      collar.scale.z *= 0.8;
      collar.rotation.z = 0.067;
    }
  }
  chest.remove(head);
  bake(chest);
  bake(head);
  chest.add(head);
  const elbows = [];
  const torsoPivot = group(body, 0, 0.98, 0);
  torsoPivot.add(chest);
  chest.position.y = 0;
  for (let i of [-1, 1]) {
    let a = group(body, 0.177 * i, 0.976, 0),
      l = group(a, 0, -0.444, 0);
    beam(a, coal, 0, 0.027, 0, i * 0.055, -0.445, 0, 0.168, 0.12, 8);
    beam(l, boot, i * 0.057, 0, 0, i * 0.093, -0.438, 0, 0.143, 0.101, 8);
    ball(l, leather, i * 0.088, -0.42, -0.071, 0.151, 0.117, 0.239, 1);
    box(l, coal, i * 0.089, -0.507, -0.071, 0.243, 0.054, 0.369);
    for (let y of [-0.092, -0.302]) cyl(l, bro, i * 0.082, y, 0, 0.146, 0.136, 0.065, 8);
    if (special) {
      ball(l, iron, i * 0.059, -0.029, -0.106, 0.133, 0.146, 0.078, 1);
      cyl(l, trim, i * 0.063, -0.058, 0, 0.148, 0.148, 0.031);
    }
    a.remove(l);
    bake(a);
    a.add(l);
    bake(l);
    legs.push({ a, l });
    let b = group(torsoPivot, i * 0.404, 0.57, 0);
    const fore = group(b, 0, -0.377, 0);
    beam(b, hero ? leather : cloth, 0, 0.013, 0, 0, -0.377, 0, 0.145, 0.116, 8);
    ball(fore, boot, 0, 0, 0, 0.121);
    beam(fore, boot, 0, 0, 0, 0, -0.33, 0, 0.124, 0.099, 8);
    ball(fore, special ? leather : face, 0, -0.367, 0, 0.117, 0.141, 0.115, 1);
    if (special) {
      for (let j = 0; j < 3; j++) {
        let pal = group(b, i * (0.018 + j * 0.053), 0.057 - 0.072 * j, 0, i * -0.232);
        cyl(pal, brass, 0, -0.051, 0, 0.247 - j * 0.012, 0.268 - j * 0.012, 0.071, 8);
        cyl(pal, guard ? 0x566785 : 0x493342, 0, 0.021, 0, 0.161 - j * 0.012, 0.25 - j * 0.012, 0.115, 8);
        cyl(pal, trim, 0, -0.025, 0, 0.23 - j * 0.012, 0.264 - j * 0.012, 0.035, 8);
      }
      ball(b, trim, i * 0.08, 0.136, 0, 0.082, 0.062, 0.077, 1);
      for (let j = 0; j < 3; j++)
        for (let side of [-1, 1])
          ball(
            b,
            gold,
            i * (0.12 + j * 0.031),
            0.067 - j * 0.076,
            side * (0.21 - j * 0.012),
            0.027,
            0.023,
            0.024,
            1,
          );
      for (let j = 0; j < 3; j++)
        cyl(
          fore,
          j === 1 ? bro : trim,
          0,
          -0.05 - j * 0.096,
          0,
          0.151 - 0.012 * j,
          0.143 - 0.012 * j,
          0.068,
          9,
        );
    }
    b.remove(fore);
    bake(b);
    bake(fore);
    b.add(fore);
    elbows.push(fore);
    arms.push(b);
  }
  let cape = group(torsoPivot, 0, 0.66, 0.204);
  if (special) {
    let H = red ? 0.941 : 1.16,
      u = hero ? 0.51 : 0.426;
    for (let j = 0; j < 10; j++) {
      let point = (n, t) => [
        (n / 5 - 1) * mix(0.299, u, t),
        -H * t + Math.abs(n - 5) * 0.043 * t,
        0.016 + t * 0.313 + sin(n * 2.92) * 0.056 * t + sin(n * 0.66) * 0.015,
      ];
      for (let [a, b, c] of [
        [0, 0.89, cloth],
        [0.89, 0.925, trim],
        [0.925, 1, cloth],
      ]) {
        if (hero) {
          shape(
            cape,
            meshGeo(
              [...point(j, a), ...point(j, b), ...point(j + 1, b), ...point(j + 1, a)],
              [j / 10, 1 - a, j / 10, 1 - b, (j + 1) / 10, 1 - b, (j + 1) / 10, 1 - a],
              [0, 1, 2, 2, 3, 0],
            ),
            0xffffff,
            0,
            0,
            0,
            "cape",
          );
        } else quad(cape, c, point(j, a), point(j, b), point(j + 1, b), point(j + 1, a), "cloth");
      }
      if (j === 0 || j === 9)
        beam(cape, trim, ...point(j === 0 ? 0 : 10, 0), ...point(j === 0 ? 0 : 10, 0.942), 0.019, 0.015);
    }
    if (!hero) {
      let mark = group(cape, 0, -0.524, 0.233);
      mark.rotation.x = -0.247;
      sigil(mark, 0, 0, 0, 0.692);
      for (let i of [-1, 1]) beam(cape, brass, 0, -0.88, 0.34, i * 0.299, -0.531, 0.236, 0.012, 0.008);
    }
    if (hero) {
      let staff = group(torsoPivot, -0.418, 0.145, 0.274);
      staff.rotation.z = 0.33;
      cyl(staff, boot, 0, 0, 0, 0.041, 0.086, 1.46, 8);
      for (let y of [-0.72, 0.35, 0.46, 0.74]) cyl(staff, gold, 0, y, 0, 0.083, 0.086, 0.059, 8);
      ball(staff, 0x41b4c9, 0, 0.865, 0, 0.105, 0.208, 0.105, 0);
      ball(staff, 0x7dffff, 0, 0.865, 0, 0.081, 0.184, 0.081, 0, "lit");
      for (let s of [-1, 1]) beam(staff, gold, 0, 0.687, 0, s * 0.119, 0.94, 0, 0.061, 0.023);
      bake(staff);
    }
    bake(cape);
  }
  if (dwarf) root.scale.set(1.13, 0.738, 1.13);
  else if (red) root.scale.set(0.874, 0.95, 0.882);
  else if (!special) root.scale.setScalar(range(0.78, 0.97));
  // Solve the elbow from shoulder and wrist in upper-body space. Keep the elbow below the grip.
  const down = new T.Vector3(0, -1, 0);
  function reach(j, target, blend = 1) {
    if (blend <= 0) return;
    const upper = arms[j],
      lower = elbows[j];
    const axis = torsoPivot.worldToLocal(target.clone()).sub(upper.position);
    const d = clamp(axis.length(), 0.052, 0.743);
    axis.normalize();
    const pole = new T.Vector3(j ? 0.46 : -0.46, -1, 0.3);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    const along = (0.377 ** 2 - 0.367 ** 2 + d * d) / (2 * d);
    const hinge = axis
      .clone()
      .multiplyScalar(along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 0.377 ** 2 - along ** 2)));
    const q1 = new T.Quaternion().setFromUnitVectors(down, hinge.clone().normalize());
    const q2 = new T.Quaternion().setFromUnitVectors(down, axis.multiplyScalar(d).sub(hinge).normalize());
    upper.quaternion.slerp(q1, blend);
    lower.quaternion.slerp(q1.invert().multiply(q2), blend);
  }
  function pose(t, speed = 0, riding = false, cast = 0, jump = false, style = {}) {
    const {
      seat = +riding,
      bank = 0,
      pitch = 0,
      look = 0,
      duck = 0,
      alarm = 0,
      clock = t,
      kick = 0,
      coach = false,
    } = style;
    const a = clamp(speed / 4.5, 0, 1),
      fast = clamp((speed - 4) / 5, 0, 1);
    const stride = sin(t),
      air = jump ? 1 : 0,
      walk = a * (1 - seat) * (1 - air);
    const breathe = sin(clock * 2.7) * 0.012;
    body.rotation.set(0, 0, 0);
    body.position.set(
      0.03 * stride * walk,
      -0.17 * seat + (0.06 * Math.abs(stride) - 0.053) * walk + breathe - 0.235 * duck,
      0,
    );
    torsoPivot.rotation.set(
      -0.04 * walk - 0.145 * fast + pitch - 0.48 * duck + 0.22 * alarm - 0.56 * air * 0.25,
      stride * 0.145 * walk + look * 0.35,
      bank + stride * 0.038 * walk,
    );
    chest.rotation.x = breathe;
    head.rotation.set(
      -torsoPivot.rotation.x * 0.52 + 0.06 * sin(clock * 1.73),
      look * 0.68 + 0.055 * sin(clock * 1.57) - stride * 0.08 * walk,
      -bank * 0.48,
    );
    cape.rotation.x =
      -0.075 -
      0.42 * seat -
      0.36 * a +
      0.073 * sin(t * 2) * a -
      0.12 * fast -
      0.29 * air +
      0.02 * sin(clock * 2);
    cape.rotation.z = bank * 0.7 - 0.082 * stride * walk + 0.035 * sin(clock * 3.1);
    cape.rotation.y = -bank * 0.85 - 0.064 * stride * a;
    for (let j = 0; j < 2; j++) {
      const sign = j ? 1 : -1;
      const swing = sign * stride,
        lift = Math.max(0, sign * cos(t));
      const hip = jump
        ? 0.68 + 0.35 * sign
        : swing * (1 - 0.83 * Math.abs(style.strafe || 0)) * a * (0.52 + 0.22 * fast) +
          0.1 +
          0.19 * lift * a +
          0.57 * duck;
      legs[j].a.rotation.set(
        mix(hip, coach ? 1.39 : 0.91, seat),
        0,
        sign * mix(0.038, coach ? 0.14 : 0.505, seat) + kick * (j ? 1 : -1),
      );
      legs[j].l.rotation.x = mix(
        jump ? -1.03 : -0.16 - (0.7 + 0.61 * fast) * a * lift - 1.1 * duck,
        coach ? -1.52 : -1.07,
        seat,
      );
      arms[j].rotation.set(
        mix(
          -swing * walk * 0.731 - 0.31 * fast - 0.09 + 0.36 * air + 0.18 * duck,
          coach ? 0.92 : 0.73,
          seat,
        ) +
          alarm * 1.6,
        -sign * seat * 0.25,
        sign * (0.174 + 0.11 * a + 0.54 * air + 0.9 * alarm - 0.21 * seat),
      );
      if (style.guarded) {
        legs[j].a.rotation.z += stride * (style.strafe || 0) * sign * 0.41;
        arms[j].rotation.x += j && cast > 0 ? 0 : 0.41;
        arms[j].rotation.z += sign * 0.12;
      }
      elbows[j].rotation.set(mix(0.32 + fast * 0.78 + 0.12 * walk, 0.58, seat), 0, 0);
      if (j && cast > 0) {
        const thrust = clamp(Math.min((0.34 - cast) / 0.075, cast / 0.117), 0, 1);
        arms[j].rotation.x = mix(arms[j].rotation.x, 1.59, thrust);
        arms[j].rotation.z = mix(arms[j].rotation.z, 0.3, thrust);
        elbows[j].rotation.x = mix(elbows[j].rotation.x, 0.22, thrust);
      }
    }
  }
  return { root, body, shadow, pose, legs, arms, elbows, head, torsoPivot, reach };
}
export function horse(scene, wagon = false, c = 0x99512e) {
  let root = group(scene),
    body = group(root),
    legs = [],
    wheels = [];
  shade(root, 0, 0, 3.54, 4.35);
  ball(body, c, 0, 1.245, 0, 0.511, 0.547, 1.061, 2, "hide");
  ball(body, c, 0, 1.295, -0.566, 0.465, 0.604, 0.533, 2, "hide");
  ball(body, c, 0, 1.32, 0.594, 0.526, 0.582, 0.628, 2, "hide");
  const neck = group(root, 0, 1.43, -0.54);
  const skull = group(neck, 0, -1.43, 0.54);
  beam(skull, c, 0, 1.38, -0.565, 0, 2.14, -1.082, 0.456, 0.276, 10);
  beam(skull, coal, 0, 1.51, -0.22, 0, 2.37, -0.982, 0.164, 0.191, 8);
  ball(skull, c, 0, 2.208, -1.127, 0.295, 0.375, 0.435, 2, "hide").rotation.x = 0.64;
  beam(skull, c, 0, 2.25, -1.165, 0, 1.93, -1.609, 0.291, 0.186, 9);
  ball(skull, boot, 0, 1.94, -1.609, 0.216, 0.168, 0.2, 1);
  for (let i of [-1, 1]) {
    beam(skull, c, i * 0.121, 2.413, -1.094, i * 0.214, 2.788, -0.993, 0.108, 0.015, 7);
    ball(skull, coal, i * 0.267, 2.246, -1.267, 0.046, 0.054, 0.062, 1);
    beam(skull, boot, i * 0.289, 2.392, -1.066, i * 0.179, 1.917, -1.577, 0.03);
    beam(skull, leather, i * 0.19, 1.9, -1.54, i * 0.38, 1.63, -0.126, 0.025);
    ball(skull, gold, i * 0.253, 2.09, -1.407, 0.055);
  }
  for (let i = 0; i < 13; i++) {
    let y = 1.69 + i * 0.063,
      z = -0.38 - i * 0.058;
    beam(skull, i % 2 ? 0x312132 : 0x40252d, 0, y, z, 0, y + 0.115, z + 0.26, 0.148, 0.018, 7);
  }
  bake(skull);
  for (let side of [-1, 1]) {
    beam(body, brass, side * 0.4, 1.59, -0.76, side * 0.38, 1.16, -0.899, 0.047);
    beam(body, leather, side * 0.385, 1.16, -0.88, side * 0.54, 1.38, 0.22, 0.07);
    ball(body, gold, side * 0.36, 1.27, -0.955, 0.082, 0.093, 0.074, 1);
  }
  beam(body, leather, 0, 1.977, -1.553, 0, 2.039, -1.487, 0.228, 0.24, 9);
  const tail = group(root, 0, 1.54, 1);
  beam(tail, coal, 0, 0, 0, 0, -0.96, 0.49, 0.136, 0.207, 8);
  beam(tail, coal, 0, -0.92, 0.47, 0, -1.25, 0.44, 0.207, 0.04, 8);
  bake(tail);
  ball(body, 0x9c2026, 0, 1.591, 0.158, 0.585, 0.27, 0.68, 1);
  ball(body, boot, 0, 1.759, 0.089, 0.463, 0.208, 0.514, 1);
  for (let i of [-1, 1]) {
    box(body, leather, i * 0.485, 1.455, 0.422, 0.192, 0.421, 0.463);
    box(body, brass, i * 0.49, 1.54, 0.414, 0.203, 0.06, 0.47);
  }
  bake(body);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let l = group(root, i * 0.281, 1.194, j * 0.654);
      beam(l, c, 0, 0, 0, 0, -0.59, 0, 0.194, 0.099);
      bake(l);
      const shin = group(l, 0, -0.59, 0);
      ball(shin, c, 0, 0, 0, 0.113);
      beam(shin, c, 0, 0, 0, 0, -0.485, 0, 0.106, 0.08);
      cyl(shin, cream, 0, -0.35, 0, 0.097, 0.117, 0.143, 7);
      bake(shin);
      const hoof = group(shin, 0, -0.495, 0);
      cyl(hoof, coal, 0, 0, -0.02, 0.108, 0.139, 0.217, 7);
      legs.push({ l, shin, hoof, i, j });
    }
  const hitch = group(root),
    carriage = group(hitch, 0, 0, 3.015);
  const lines = [];
  if (wagon) {
    const a = carriage;
    for (const side of [-1, 1]) {
      const line = cyl(root, 0x522d20, 0, 0, 0, 0.023, 0.023, 1, 6);
      lines.push({ line, side });
      box(a, wood, side * 1.03, 1.02, -0.88, 0.45, 0.085, 0.72);
      box(a, brass, side * 1.23, 1.04, -0.88, 0.066, 0.094, 0.72);
    }
    box(a, wood, 0, 0.836, 0, 2.1, 0.316, 2.85, "timber");
    for (let i of [-1, 1]) {
      beam(a, wood, i * 0.62, 1.25, -3.18, i * 0.82, 0.75, 0.22, 0.076);
      for (let j of [-1, 1]) {
        let b = group(a, i * 1.142, 0.66, j * 0.937);
        cyl(b, iron, 0, 0, 0, 0.676, 0.676, 0.198, 16).rotation.z = pi / 2;
        cyl(b, lightwood, 0.08 * i, 0, 0, 0.573, 0.573, 0.127, 16).rotation.z = pi / 2;
        for (let k = 0; k < 6; k++)
          box(b, wood, i * 0.154, 0, 0, 0.09, 0.067, 1.12).rotation.x = (k * pi) / 6;
        cyl(b, gold, 0.17 * i, 0, 0, 0.154, 0.154, 0.224).rotation.z = pi / 2;
        bake(b);
        a.remove(b);
        wheels.push(b);
      }
      for (let j = 0; j < 3; j++) box(a, lightwood, i, 0.99 + j * 0.16, 0.33, 0.109, 0.138, 2.19, "timber");
      box(a, brass, i, 1.464, 0.325, 0.141, 0.106, 2.25);
      box(a, wood, 0, 1.34, i * 1.26, 1.94, 0.76, 0.129, "timber");
    }
    box(a, 0x84252e, 0, 1.427, 0.52, 1.85, 0.877, 1.512, "cloth");
    sigil(a, 0, 1.56, 1.385, 0.57);
    box(a, boot, 0, 1.505, -0.89, 1.623, 0.234, 0.676);
    bake(a);
    for (let w of wheels) {
      w.position.z += 3.015;
      hitch.add(w);
    }
  }
  const up = new T.Vector3(0, 1, 0);
  function pose(
    t,
    speed,
    { clock = t, travel = t, axle = 0, pitch = 0, bank = 0, startle = 0, reins = 1 } = {},
  ) {
    const moving = clamp(Math.abs(speed) / 4, 0, 1),
      gallop = clamp((Math.abs(speed) - 5) / 7, 0, 1);
    const cycle = sin(t),
      bounce = (0.032 * Math.abs(cycle) + 0.094 * Math.max(0, cycle) * gallop) * moving;
    const breath = 0.014 * sin(clock * 2.7);
    body.position.y = bounce + breath - 0.02 * moving;
    body.rotation.x = 0.043 * cos(t) * moving + pitch * 0.4 + startle * 0.085;
    body.rotation.z = bank * 0.52;
    neck.position.y = 1.43 + body.position.y + 0.034 * cycle * moving;
    neck.rotation.set(
      0.078 * sin(t - 0.37) * moving + 0.042 * sin(clock * 2.23) + startle * 0.32,
      0.072 * sin(clock * 1.7) * (1 - moving) + bank * 0.5,
      bank * 0.55,
    );
    tail.position.y = 1.54 + body.position.y;
    tail.rotation.set(
      -0.33 * moving + 0.15 * sin(t * 1.3) * moving,
      0.29 * sin(clock * 3.1),
      0.16 * sin(clock * 3.6) * (0.4 + moving),
    );
    for (let { l, shin, hoof, i, j } of legs) {
      const offset = (i > 0 ? pi : 0) + (j > 0 ? pi : 0);
      const angle = t + mix(offset, (j > 0 ? pi : 0) + (i > 0 ? 0.69 : 0), gallop);
      const lift = Math.max(0, cos(angle)) * moving;
      const bend = (j < 0 ? -1 : 1) * (0.13 + lift * (0.73 + 0.66 * gallop));
      const sweep = sin(angle) * moving * (0.49 + 0.24 * gallop);
      l.rotation.x = sweep - bend * 0.42;
      shin.rotation.x = bend;
      hoof.rotation.x = -l.rotation.x - bend + 0.29 * lift;
      // Anchor hooves through the weight-bearing part of the stride.
      const support = 0.59 * cos(l.rotation.x) + 0.495 * cos(l.rotation.x + bend) + 0.109;
      l.position.y = support + 0.036 * lift + 0.18 * lift * lift + 0.06 * moving * gallop;
    }
    hitch.rotation.y = axle;
    carriage.position.y = 0.018 * moving * sin(travel * 5.2) + 0.028 * startle;
    carriage.rotation.z = -bank * 0.13;
    carriage.rotation.x = pitch * 0.12 + 0.012 * moving * cos(travel * 3);
    for (let w of wheels) w.rotation.x = -travel / 0.676;
    for (let { line, side } of lines) {
      const start = new T.Vector3(side * 0.39, 1.69, -0.19);
      const end = new T.Vector3(side * 0.33, mix(1.63, 2.1, reins), mix(1.81, 1.49, reins)).applyQuaternion(
        hitch.quaternion,
      );
      line.position.lerpVectors(start, end, 0.5);
      line.scale.y = start.distanceTo(end);
      line.quaternion.setFromUnitVectors(up, end.sub(start).normalize());
    }
  }
  return { root, pose, wagon, carriage, wheels, hitch, neck, legs, tail };
}
