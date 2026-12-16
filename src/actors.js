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
  bake(chest);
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
    let b = group(body, i * 0.404, 1.55, 0);
    beam(b, hero ? leather : cloth, 0, 0.013, 0, i * 0.148, -0.334, 0, 0.145, 0.116, 8);
    beam(b, boot, i * 0.148, -0.334, 0, i * 0.167, -0.627, -0.114, 0.119, 0.099, 8);
    ball(b, special ? leather : face, i * 0.17, -0.65, -0.13, 0.117, 0.155, 0.115, 1);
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
        beam(
          b,
          j === 1 ? bro : trim,
          i * 0.154,
          -0.355 - j * 0.092,
          -0.018 - j * 0.041,
          i * 0.161,
          -0.409 - j * 0.092,
          -0.04 - j * 0.041,
          0.152 - j * 0.012,
          0.14 - j * 0.012,
          9,
        );
    }
    bake(b);
    arms.push(b);
  }
  let cape = group(body, 0, 1.64, 0.204);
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
      let staff = group(body, -0.418, 1.125, 0.274);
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
  function pose(t, speed = 0, riding = false, cast = 0, jump = false) {
    let a = Math.min(1, speed * 0.243),
      s = sin(t),
      r = riding;
    body.position.y = (r ? -0.17 : 0) + Math.abs(s) * 0.084 * a + sin(t * 0.415) * 0.012;
    chest.rotation.y = s * 0.113 * a;
    chest.rotation.x = -a * 0.091 - 0.025 * sin(t * 0.4);
    cape.rotation.x = r ? -0.71 : -0.06 - a * 0.348 + sin(t * 2) * 0.054 * a;
    for (let j = 0; j < 2; j++) {
      let f = j ? 1 : -1;
      legs[j].a.rotation.x = r ? 0.82 : jump ? 0.65 + 0.38 * f : s * a * 0.731 * f + 0.076;
      legs[j].a.rotation.z = f * (r ? 0.43 : 0.033);
      legs[j].l.rotation.x = r ? -0.97 : jump ? -0.97 : -0.116 - 0.88 * a * Math.max(0, cos(t) * f);
      arms[j].rotation.x = r ? 1.141 : j && cast > 0 ? 1.63 : jump ? 0.54 : -s * f * 0.661 * a + 0.082;
      arms[j].rotation.z = f * (0.036 + 0.052 * a + (jump ? 0.52 : 0));
    }
  }
  return { root, body, shadow, pose };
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
  beam(body, c, 0, 1.38, -0.565, 0, 2.14, -1.082, 0.456, 0.276, 10);
  beam(body, coal, 0, 1.51, -0.22, 0, 2.37, -0.982, 0.164, 0.191, 8);
  ball(body, c, 0, 2.208, -1.127, 0.295, 0.375, 0.435, 2, "hide").rotation.x = 0.64;
  beam(body, c, 0, 2.25, -1.165, 0, 1.93, -1.609, 0.291, 0.186, 9);
  ball(body, boot, 0, 1.94, -1.609, 0.216, 0.168, 0.2, 1);
  for (let i of [-1, 1]) {
    beam(body, c, i * 0.121, 2.413, -1.094, i * 0.214, 2.788, -0.993, 0.108, 0.015, 7);
    ball(body, coal, i * 0.267, 2.246, -1.267, 0.046, 0.054, 0.062, 1);
    beam(body, boot, i * 0.289, 2.392, -1.066, i * 0.179, 1.917, -1.577, 0.03);
    beam(body, leather, i * 0.19, 1.9, -1.54, i * 0.38, 1.63, -0.126, 0.025);
    ball(body, gold, i * 0.253, 2.09, -1.407, 0.055);
  }
  for (let i = 0; i < 13; i++) {
    let y = 1.69 + i * 0.063,
      z = -0.38 - i * 0.058;
    beam(body, i % 2 ? 0x312132 : 0x40252d, 0, y, z, 0, y + 0.115, z + 0.26, 0.148, 0.018, 7);
  }
  for (let side of [-1, 1]) {
    beam(body, brass, side * 0.4, 1.59, -0.76, side * 0.38, 1.16, -0.899, 0.047);
    beam(body, leather, side * 0.385, 1.16, -0.88, side * 0.54, 1.38, 0.22, 0.07);
    ball(body, gold, side * 0.36, 1.27, -0.955, 0.082, 0.093, 0.074, 1);
  }
  beam(body, leather, 0, 1.977, -1.553, 0, 2.039, -1.487, 0.228, 0.24, 9);
  beam(body, coal, 0, 1.54, 1, 0, 0.4, 1.49, 0.136, 0.248, 7);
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
      beam(l, c, 0, 0, 0, 0, -0.604, j * 0.087, 0.194, 0.099);
      beam(l, c, 0, -0.591, j * 0.087, 0, -1.074, 0, 0.106, 0.08);
      cyl(l, coal, 0, -1.085, 0, 0.115, 0.137, 0.217, 7);
      cyl(l, cream, 0, -0.937, 0, 0.097, 0.117, 0.143, 7);
      bake(l);
      legs.push({ l, i, j });
    }
  if (wagon) {
    let a = group(root, 0, 0, 3.015);
    shade(a, 0, 0, 3.4, 3.9);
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
    for (let w of wheels) a.add(w);
  }
  function pose(t, speed) {
    let a = clamp(speed / 7, 0, 1);
    body.position.y = Math.abs(sin(t)) * 0.124 * a;
    for (let { l, i, j } of legs) l.rotation.x = sin(t + (j > 0 ? pi : 0) + i * 0.721) * a * 0.601;
    for (let w of wheels) w.rotation.x = -t * 1.57;
  }
  return { root, pose, wagon };
}
