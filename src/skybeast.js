import {
  T,
  pi,
  tau,
  sin,
  cos,
  group,
  ball,
  cyl,
  beam,
  shape,
  meshGeo,
  quad,
  bake,
  mat,
  gold,
} from "./art.js";
// Gliding wyvern, with two independently animated wing segments and a jointed tail.
export function wyvern(scene) {
  let groupRoot = group(scene),
    body = group(groupRoot),
    wings = [],
    chain = [];
  const ink = 0x472234,
    scales = 0x903333,
    wing = 0xbc4228;
  ball(body, scales, 0, 0, 0, 0.61, 0.58, 1.52, 1);
  ball(body, 0xd78b40, 0, -0.18, -0.21, 0.46, 0.46, 1.13, 1);
  beam(body, scales, 0, 0.07, -0.76, 0, 0.55, -1.98, 0.49, 0.25, 9);
  ball(body, ink, 0, 0.57, -2.14, 0.42, 0.33, 0.52, 1);
  ball(body, scales, 0, 0.481, -2.49, 0.33, 0.21, 0.446, 1);
  for (let i = 0; i < 8; i++) {
    let z = i * 0.365 - 1.6;
    beam(body, ink, 0, 0.37 + 0.09 * cos(z), z, 0, 0.91 - Math.abs(z) * 0.086, z + 0.23, 0.161, 0.01, 6);
  }
  for (let s of [-1, 1]) {
    beam(body, gold, s * 0.241, 0.67, -2.07, s * 0.482, 1.036, -1.61, 0.12, 0.014, 7);
    ball(body, 0xffcb37, s * 0.348, 0.613, -2.298, 0.062, 0.059, 0.131, 1, "lit");
    beam(body, ink, s * 0.22, -0.11, 0.4, s * 0.52, -0.72, 0.99, 0.233, 0.124, 7);
    beam(body, ink, s * 0.52, -0.72, 0.99, s * 0.546, -0.527, 1.531, 0.141, 0.04, 7);
    let a = group(groupRoot, 0.27 * s, 0.21, -0.57),
      b = group(a, 2.4 * s, 0.36, -0.62);
    let pt = [0, 0, 0],
      el = [2.4 * s, 0.36, -0.62],
      back = [-0.06 * s, -0.144, 1.99],
      knee = [1.49 * s, -0.137, 2.08],
      wrist = [2.41 * s, 0.13, 1.38];
    quad(a, wing, pt, el, knee, back, "cloth");
    quad(a, scales, el, wrist, knee, knee, "cloth");
    for (let to of [pt, knee, wrist]) beam(a, ink, ...el, ...to, 0.116, 0.044, 6);
    beam(a, gold, ...el, 2.42 * s, 0.57, -0.89, 0.098, 0.006, 6);
    a.remove(b);
    bake(a);
    a.add(b);
    let outer = [
      [0.01 * s, -0.23, 2],
      [1.12 * s, -0.492, 2.69],
      [2.16 * s, -0.58, 2.45],
      [3.3 * s, -0.58, 2.33],
      [4.35 * s, -0.31, 1.88],
    ];
    for (let j = 0; j < 4; j++) {
      let p = outer[j],
        q = outer[j + 1];
      quad(b, j % 2 ? wing : 0xa6332a, pt, p, q, q, "cloth");
      beam(b, ink, 0, 0, 0, ...q, j === 3 ? 0.133 : 0.072, 0.012, 6);
    }
    bake(b);
    wings.push({ s, a, b });
  }
  bake(body);
  let prev = group(groupRoot, 0, 0, 1.02);
  for (let j = 0; j < 7; j++) {
    let c = group(prev, 0, 0, j ? 0.52 : 0);
    chain.push(c);
    beam(c, scales, 0, 0, 0, 0, 0, 0.57, 0.327 - 0.042 * j, 0.286 - 0.042 * j, 8);
    if (j === 6) ball(c, ink, 0, 0, 0.62, 0.261, 0.071, 0.472);
    bake(c);
    prev = c;
  }
  return function update(t) {
    let a = t * 0.109 + 0.68,
      f = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * sin(t * 0.71), 2);
    groupRoot.position.set(sin(a) * 44, 16.3 + sin(t * 0.38) * 2.6, -21 + cos(a) * 18);
    groupRoot.rotation.order = "YXZ";
    groupRoot.rotation.y = -Math.atan2(44 * cos(a), 18 * sin(a));
    groupRoot.rotation.z = -0.18 - 0.13 * cos(a);
    groupRoot.rotation.x = 0.054 * sin(t * 2.7);
    for (let { s, a, b } of wings) {
      a.rotation.z = s * (0.143 + f * 0.59 * sin(t * 3.13));
      b.rotation.z = s * (-0.18 + f * 0.48 * sin(t * 3.13 - 1.19));
    }
    chain.forEach((v, j) => {
      v.rotation.y = 0.126 * sin(t * 1.35 - j * 0.53);
      v.rotation.x = 0.072 * cos(t * 1.35 - j * 0.45);
    });
  };
}
