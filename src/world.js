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
  canvas,
  tex,
  maps,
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
export const streets = [-84, -42, 0, 42, 84],
  solids = [],
  buildings = [],
  trees = [],
  waterways = [],
  lanterns = [];
const roofColors = [0xb83f23, 0xcc5322, 0x276485, 0x3c597e, 0x265876, 0x97433c];
const plaster = [0xf2bc76, 0xffdb94, 0xffe6bc, 0xf6c48f, 0xe5ada1],
  stone = 0xb7afb0;
export function block(x, z, w, d, h = 4, f = false) {
  let b = { x, z, w, d, h, l: x - w / 2, r: x + w / 2, t: z - d / 2, b: z + d / 2 };
  solids.push(b);
  if (f) buildings.push(b);
  return b;
}
export function collide(x, z, r = 0.38, y = 0) {
  if (Math.abs(x) > 98 - r || Math.abs(z) > 98 - r) return true;
  for (let b of solids) if (y < b.h && x > b.l - r && x < b.r + r && z > b.t - r && z < b.b + r) return true;
  return false;
}
export function district(x, z) {
  return z > 66
    ? "Salzkai"
    : z < -40
      ? x < -28
        ? "Nebelwald"
        : x > 30
          ? "Hochstadt"
          : "Kronfeste"
      : x < -60
        ? "Fuchshain"
        : x > 60
          ? "Osthafen"
          : z < -12
            ? "Gildenviertel"
            : z > 42
              ? "Brückenwacht"
              : "Goldmarkt";
}
function banner(g, x, y, z, c, h = 3, w = 1.35) {
  let a = group(g, x, y, z);
  a.scale.set(w / 1.35, h / 3, 1);
  beam(a, wood, -0.92, 0.1, 0, 0.92, 0.1, 0, 0.068);
  for (let i of [-1, 1]) {
    ball(a, gold, i * 0.9, 0.1, 0, 0.135);
    box(a, gold, i * 0.46, 0.02, 0, 0.14, 0.38, 0.07);
    box(a, gold, i * 0.64, -1.2, 0.04, 0.055, 2.4, 0.045);
    beam(a, gold, i * 0.64, -2.4, 0.04, 0, -2.98, 0.04, 0.038);
  }
  box(a, c, 0, -1.2, 0, 1.35, 2.45, 0.05, "cloth");
  quad(a, c, [-0.67, -2.4, 0], [0, -3, 0], [0.67, -2.4, 0], [0, -2.32, 0], "cloth");
  box(a, gold, 0, -0.18, 0.04, 1.3, 0.04, 0.025);
  sigil(a, 0, -1.31, 0.075, 0.99);
  ball(a, gold, 0, -2.2, 0.07, 0.07, 0.14, 0.04);
}
function light(g, x, y, z, near = false) {
  let a = group(g, x, y, z);
  box(a, iron, 0, 0.45, -0.3, 0.09, 0.11, 0.84);
  cyl(a, dark, 0, 0.27, 0, 0.035, 0.035, 0.42, 6);
  cyl(a, brass, 0, 0.21, 0, 0.08, 0.28, 0.16, 4);
  cyl(a, 0xffd164, 0, -0.08, 0, 0.23, 0.16, 0.43, 4, "lit");
  cyl(a, iron, 0, -0.34, 0, 0.2, 0.08, 0.13, 4);
  for (let i = 0; i < 4; i++) {
    let x = sin((i * pi) / 2),
      z = cos((i * pi) / 2);
    beam(a, iron, x * 0.225, 0.14, z * 0.225, x * 0.158, -0.3, z * 0.158, 0.018);
  }
  if (near) glow(a, 0, 0, 0.12, 2.3);
}
function flowerbox(g, x, y, z, w = 1.5) {
  box(g, lightwood, x, y, z, w, 0.29, 0.45);
  box(g, wood, x, y + 0.095, z, w + 0.06, 0.06, 0.47);
  for (let i = 0; i < 8; i++) {
    let X = x + range(-0.44, 0.44) * w;
    ball(g, pick([0x31642d, 0x7f9e22, 0x3a8022]), X, y + 0.22, z + 0.09, 0.23, 0.23, 0.19);
    ball(g, pick([0xef4944, 0xff9a22, 0xffdae2, 0xdb2742]), X, y + range(0.23, 0.46), z + 0.21, 0.106);
  }
}
function windowFrame(g, x, y, z, detail) {
  let a = group(g, x, y, z);
  box(a, dark, 0, 0, 0, 1.49, 1.9, 0.16);
  box(a, pick([0x537083, 0x374652, 0xffbf5b, 0x395064, 0xffc258]), 0, 0, 0.09, 1.22, 1.6, 0.035);
  box(a, wood, 0, 0, 0.13, 0.099, 1.76, 0.085);
  box(a, wood, 0, 0.14, 0.14, 1.32, 0.1, 0.09);
  box(a, lightwood, 0, -0.98, 0, 1.79, 0.15, 0.45);
  box(a, wood, 0, 1, 0, 1.66, 0.15, 0.25);
  if (detail) {
    for (let i of [-1, 1]) {
      box(a, wood, i * 0.95, 0, 0, 0.42, 1.79, 0.17);
      for (let j of [-0.6, 0.6]) box(a, lightwood, i * 0.95, j, 0.09, 0.46, 0.115, 0.07);
    }
    if (rnd() < 0.6) flowerbox(a, 0, -0.97, 0.28);
  }
}
function house(g, x, z, turn, w, d, H, rc, detail) {
  let a = group(g, x, 0, z, turn),
    h = H * 0.49,
    f = d / 2,
    u = w / 2,
    peak = H + w * range(0.34, 0.52),
    c = pick(plaster);
  block(x, z, turn % pi === 0 ? w : d, turn % pi === 0 ? d : w, H, true);
  shade(a, 0, 0, w * 1.66, d * 1.72);
  box(a, pick([0xb49687, 0xbfb1a5, 0xd3af8b]), 0, h / 2, 0, w - 0.3, h, d - 0.25, "stone");
  box(a, c, 0, (H + h) / 2, 0, w, H - h, d, "plaster");
  box(a, wood, 0, h, 0, w + 0.3, 0.33, d + 0.3, "timber");
  box(a, wood, 0, H, 0, w + 0.48, 0.35, d + 0.46, "timber");
  box(a, 0x65535a, 0, 0.25, 0, w, 0.5, d, "stone");
  let over = u + 0.66;
  for (let i of [-1, 1]) {
    let edge = i * over;
    quad(
      a,
      rc,
      [edge, H - 0.46, -f - 0.82],
      [edge, H - 0.46, f + 0.82],
      [0, peak, f + 0.82],
      [0, peak, -f - 0.82],
      "slate",
      1,
      0.84,
    );
    box(a, wood, edge, H - 0.5, 0, 0.27, 0.32, d + 1.79, "timber");
    for (let s of [-1, 1]) {
      beam(a, wood, edge, H - 0.49, (f + 0.82) * s, 0, peak + 0.07, (f + 0.82) * s, 0.24, 0.21, 6, "timber");
      box(a, wood, u * i - 0.08 * i, H / 2, (f - 0.06) * s, 0.29, H, 0.32, "timber");
    }
    box(a, wood, u * i, (h + H) * 0.5, 0, 0.24, H - h, 0.19);
  }
  beam(a, dark, 0, peak, -f - 0.97, 0, peak, f + 0.97, 0.18, 0.18, 7);
  for (let i of [1, -1]) {
    let b = group(a, 0, 0, i * f, i > 0 ? 0 : pi);
    quad(b, c, [-u, H, 0], [u, H, 0], [0, peak, 0], [0, peak, 0], "plaster");
    box(b, wood, 0, (H + peak) / 2, 0.05, 0.22, peak - H, 0.18);
    for (let s of [-1, 1]) {
      let X = s * u * 0.5;
      beam(b, wood, s * (u - 0.18), H, 0.08, s * u * 0.42, H + (peak - H) * 0.52, 0.08, 0.116, 0.116, 5);
      box(b, wood, s * u * 0.23, (H + h) / 2, 0.05, 0.19, H - h, 0.16);
      windowFrame(b, X, (H + h) / 2, 0.09, detail && i === 1);
      beam(b, wood, s * u * 0.96, h + 0.15, 0.04, s * u * 0.76, H - 0.08, 0.04, 0.125, 0.11, 5);
    }
    if (i < 0) continue;
    if (peak - H > 2.65) {
      cyl(b, wood, 0, H + 1.38, 0.2, 0.74, 0.74, 0.17, 12).rotation.x = pi / 2;
      cyl(b, 0xffcb66, 0, H + 1.38, 0.32, 0.54, 0.54, 0.15, 12).rotation.x = pi / 2;
      box(b, wood, 0, H + 1.38, 0.43, 0.089, 1.17, 0.1);
      box(b, wood, 0, H + 1.38, 0.44, 1.15, 0.095, 0.1);
    }
    box(b, dark, 0, 1.37, 0, 1.98, 2.76, 0.21);
    box(b, lightwood, 0, 1.25, 0.134, 1.61, 2.56, 0.11, "timber");
    for (let j = 0; j < 5; j++) box(b, wood, 0.31 * (j - 2), 1.25, 0.2, 0.021, 2.5, 0.04);
    for (let j of [0.44, 2.05]) box(b, iron, 0, j, 0.21, 1.57, 0.12, 0.08);
    ball(b, gold, 0.52, 1.2, 0.29, 0.101);
    box(b, stone, 0, 0.1, 0.24, 2.17, 0.2, 0.85);
    for (let s of [-1, 1]) {
      box(b, wood, s * 1.15, h / 2, 0, 0.2, h, 0.21);
      if (w > 6) windowFrame(b, s * u * 0.67, h * 0.48, 0, detail);
    }
    light(b, 1.24, 2.51, 0.64, detail);
    if (rnd() > 0.48 && detail)
      banner(b, -1.14, H - 0.27, 0.32, pick([0x194484, 0x96253b, 0x126b6f]), H - h - 0.05, 1.3);
  }
  let dx = u * 0.57 * pick([-1, 1]);
  box(a, 0x967064, dx, peak - 1, 0, 1, 3.8, 0.92, "stone");
  box(a, 0x663337, dx, peak + 0.81, 0, 1.23, 0.25, 1.09);
  if (detail)
    for (let s of [-1, 1]) {
      let b = group(a, s * u, 0, 0, (s * pi) / 2);
      windowFrame(b, 0, (h + H) / 2, 0, true);
      windowFrame(b, 0, h / 2, 0, false);
      for (let i of [-1, 1]) box(b, wood, i * f * 0.62, H * 0.5, 0.02, 0.22, H, 0.19);
    }
  bake(a);
}
export function barrel(g, x, z, s = 1, y = 0) {
  let a = group(g, x, y, z);
  a.scale.setScalar(s);
  for (let i of [0, 1])
    cyl(a, lightwood, 0, 0.29 + i * 0.56, 0, i ? 0.405 : 0.49, i ? 0.49 : 0.405, 0.56, 12, "timber");
  for (let y of [0.11, 0.43, 0.73, 1.04])
    cyl(a, iron, 0, y, 0, y < 0.2 || y > 1 ? 0.44 : 0.495, y < 0.2 || y > 1 ? 0.44 : 0.495, 0.078, 12);
  cyl(a, wood, 0, 1.14, 0, 0.41, 0.42, 0.04, 12);
  shade(a, 0, 0, 1.7, 1.65);
}
function crate(g, x, z, s = 1, y = 0) {
  let a = group(g, x, y, z, range(-0.24, 0.24));
  a.scale.setScalar(s);
  box(a, lightwood, 0, 0.5, 0, 0.95, 0.93, 0.95, "timber");
  for (let i of [1, -1]) {
    for (let j of [1, -1]) box(a, wood, 0.45 * i, 0.5, 0.45 * j, 0.11, 1, 0.11);
    box(a, wood, 0, 0.5, 0.49 * i, 1.26, 0.105, 0.06).rotation.z = 0.76 * i;
    box(a, wood, 0.49 * i, 0.5, 0, 0.06, 0.105, 1.26).rotation.x = 0.76 * i;
  }
  for (let h of [0.07, 0.93]) box(a, wood, 0, h, 0, 1, 0.13, 1);
  shade(a, 0, 0, 1.95, 1.95);
}
function stall(g, x, z, r, c) {
  let a = group(g, x, 0, z, r);
  block(x, z, Math.abs(sin(r)) > 0.5 ? 2.45 : 4.7, Math.abs(sin(r)) > 0.5 ? 4.7 : 2.45, 3.6);
  shade(a, 0, 0.3, 7, 5);
  box(a, wood, 0, 0.53, 0.44, 4.6, 1.03, 1.39, "timber");
  for (let j = 0; j < 15; j++)
    box(a, pick([lightwood, 0xb56532, 0xa05529]), -2.1 + j * 0.3, 0.54, 1.15, 0.29, 0.97, 0.081);
  box(a, brass, 0, 0.99, 0.44, 4.85, 0.13, 1.62);
  box(a, wood, 0, 0.15, 1.18, 4.6, 0.14, 0.1);
  for (let i of [-1, 1]) {
    cyl(a, wood, i * 2.22, 1.84, -1, 0.075, 0.105, 3.69);
    cyl(a, wood, i * 2.22, 1.51, 1.33, 0.07, 0.089, 3.02);
    ball(a, gold, i * 2.22, 3.03, 1.33, 0.12);
    beam(a, wood, i * 2.22, 2.81, 1.33, i * 2.22, 3.68, -1, 0.08);
  }
  beam(a, wood, -2.4, 2.87, 1.33, 2.4, 2.87, 1.33, 0.08);
  for (let i = 0; i < 9; i++) {
    let X = -2.565 + i * 0.57,
      C = i % 2 ? 0xffdda2 : c;
    for (let [Z, Y, Z1, Y1] of [
      [-1.6, 3.42, -0.8, 3.86],
      [-0.8, 3.86, 0.19, 3.25],
      [0.19, 3.25, 1.54, 2.94],
      [1.54, 2.94, 1.57, 2.72],
    ])
      quad(a, C, [X, Y, Z], [X + 0.57, Y, Z], [X + 0.57, Y1, Z1], [X, Y1, Z1], "cloth");
    ball(a, C, X + 0.285, 2.72, 1.56, 0.285, 0.2, 0.043, 1);
  }
  for (let i = 0; i < 4; i++) {
    let X = -1.62 + i * 1.07,
      C = [0xcf2f21, 0x91bf26, 0xff9812, 0x7355a6][i];
    box(a, wood, X, 1.12, 0.64, 0.99, 0.15, 0.91);
    for (let j = 0; j < 18; j++)
      ball(a, C, X + range(-0.35, 0.35), 1.25 + range(0, 0.15), range(0.38, 0.93), 0.13, 0.14, 0.132);
  }
  barrel(a, -2.85, 0.54, 0.95);
  crate(a, 2.78, 0.6, 0.87);
  light(a, 2.2, 2.29, 1.65, true);
}
function flowers(g, x, z, s = 1) {
  for (let i = 0; i < 10; i++) {
    let X = x + range(-s, s),
      Z = z + range(-s, s);
    let a = cyl(
      g,
      pick([0x91ab26, 0x6c991f, 0x408030]),
      X,
      0.16,
      Z,
      0.001,
      range(0.048, 0.15),
      range(0.24, 0.62),
      4,
    );
    a.rotation.z = range(-0.7, 0.7);
    if (i % 3 === 0) ball(g, pick([0xffdb3d, 0xffebad, 0xe387df]), X, 0.3, Z, 0.082, 0.065, 0.09);
  }
}
function tree(g, x, z, s, fall = false) {
  let a = group(g, x, 0, z, rnd() * tau);
  a.scale.setScalar(s);
  trees.push({ x, z, s });
  block(x, z, 0.92 * s, 0.92 * s, 4 * s);
  shade(a, 0, 0, 6, 6);
  cyl(a, wood, 0, 2, 0, 0.24, 0.53, 4, 8, "timber");
  cyl(a, 0x70412e, 0, 0.65, 0, 0.45, 0.9, 1.27, 7);
  for (let i = 0; i < 7; i++) {
    let X = sin(i * 2.4) * range(0.8, 2.2),
      Z = cos(i * 2.4) * range(0.8, 2.2),
      Y = range(3.9, 5.75) + (i === 0 ? 1 : 0);
    beam(a, wood, 0, range(1.6, 3.4), 0, X, Y, Z, 0.25, 0.095, 6);
    for (let j = 0; j < 4; j++) {
      let C = fall ? [0xaa4321, 0xd76718, 0xed9b1d, 0xffc038] : [0x306431, 0x4c8b29, 0x78a725, 0xacc531];
      ball(
        a,
        fall ? C[j] : [0x4c7665, 0xa9bca1, 0xcac89d, 0xffdb96][j],
        X + range(-0.6, 0.6),
        Y + j * 0.45,
        Z + range(-0.6, 0.6),
        1.88 - j * 0.19,
        1.55 - j * 0.18,
        1.8 - j * 0.16,
        1,
        fall ? "fall" : "leaf",
      );
    }
  }
  for (let j = 0; j < 6; j++)
    ball(
      a,
      pick([0x638d22, 0x448033]),
      range(-1.25, 1.25),
      0.38,
      range(-1.25, 1.25),
      0.8,
      0.65,
      0.76,
      0,
      "leaf",
    );
  flowers(a, 0.41, 1.24, 1.24);
}
function spire(g, x, z, h, r, c = 0x2353a1) {
  let a = group(g, x, 0, z);
  cyl(a, 0xe3d3bd, 0, h * 0.5, 0, r * 0.91, r, h, 12, "stone");
  for (let y of [0.16, 0.77, 0.96]) cyl(a, 0x958da0, 0, h * y, 0, r * 1.079, r * 1.02, r * 0.23, 12);
  cyl(a, cream, 0, h - 0.3, 0, r * 1.19, r * 0.95, 1.3, 12);
  cyl(a, gold, 0, h + 0.25, 0, r * 1.18, r * 1.17, 0.23, 12);
  for (let j = 0; j < 8; j++) {
    let b = group(a, 0, 0, 0, (j * tau) / 8);
    box(b, 0x38456a, 0, h * 0.86, r * 0.91, r * 0.33, h * 0.126, 0.25);
    box(b, 0xffbc53, 0, h * 0.86, r * 0.91 + 0.14, r * 0.12, h * 0.102, 0.05, "lit");
    if (j % 2 === 0) banner(b, 0, h * 0.72, r * 0.99, blue, Math.min(h * 0.33, 6), r * 0.74);
  }
  let H = r * 2.45;
  cyl(a, c, 0, h + H * 0.24, 0, r * 0.57, r * 1.33, H * 0.48, 12, "slate");
  cyl(a, c, 0, h + H * 0.72, 0, 0.08, r * 0.69, H * 0.62, 12, "slate");
  cyl(a, gold, 0, h + H * 0.418, 0, r * 0.69, r * 0.705, 0.125, 12);
  cyl(a, gold, 0, h + H * 1.069, 0, 0.046, 0.15, 1.8, 7);
  ball(a, gold, 0, h + H * 1.052, 0, 0.29);
  let y = h + H * 1.069 + 0.81;
  quad(a, 0xc52939, [0, y, 0], [2.5, y - 0.23, 0.48], [3.6, y - 1.23, 0.15], [0, y - 1.01, 0], "cloth");
}
function castle(scene) {
  let g = group(scene, 0, 0, -68);
  block(0, -70, 43, 27, 19, true);
  box(g, 0xe8cda3, 0, 9, 0, 27, 18, 16, "stone");
  box(g, 0x365583, 0, 18, 0, 28, 0.76, 17);
  spire(g, -1, -1, 23, 4.58);
  spire(g, 6, -3, 21, 3.5);
  spire(g, -7, 3, 18, 3);
  box(g, 0xc7b5a2, 0, 4, 9, 42, 8, 4, "stone");
  for (let i = -10; i <= 10; i++) box(g, 0xe1cdaa, i * 2, 8.48, 10, 1.23, 1.19, 2.06);
  for (let s of [-1, 1]) {
    spire(g, s * 14, -4, 18, 3.52);
    spire(g, s * 19, 9, 12, 3);
    spire(g, s * 5.2, 10, 12.9, 2.32);
    for (let j = 0; j < 2; j++) banner(g, s * (8.9 + j * 5.66), 7.8, 11.23, blue, 5.9, 2.44);
  }
  box(g, 0x65505a, 0, 3.6, 11.19, 6.69, 7.2, 0.48);
  box(g, wood, 0, 3.4, 11.5, 5.95, 6.8, 0.32, "timber");
  for (let i = -5; i <= 5; i++) box(g, dark, i * 0.55, 3.42, 11.72, 0.05, 6.81, 0.12);
  for (let y of [0.77, 4.2, 6.5]) box(g, iron, 0, y, 11.8, 6, 0.22, 0.07);
  sigil(g, 0, 8.06, 12, 3.16);
  bake(g);
}
function flags(g, z, h) {
  let n = 24,
    w = 16 / n;
  for (let j = 0; j < n; j++) {
    let x = -8 + j * w,
      F = (x) => h + x * x * 0.046,
      y = F(x),
      Y = F(x + w);
    beam(g, dark, x, y, z, x + w, Y, z, 0.024, 0.024, 4);
    if (j % 5 !== 0)
      quad(
        g,
        pick([0xc53435, 0xf5b121, 0x11858c, 0x2d5a91, 0xf0cd67]),
        [x + 0.04, y, z],
        [x + w - 0.04, Y, z],
        [x + w * 0.59, y - range(0.58, 1.05), z + 0.19],
        [x + w * 0.59, y - 0.61, z + 0.19],
        "cloth",
      );
  }
}
export function chest(parent, x, z) {
  let a = group(parent, x, 0, z);
  shade(a, 0, 0, 2.48, 1.7);
  box(a, wood, 0, 0.39, 0, 1.17, 0.73, 0.81, "timber");
  cyl(a, lightwood, 0, 0.7, 0, 0.4, 0.4, 1.19, 10).rotation.z = pi / 2;
  for (let i of [-1, 1]) {
    box(a, gold, i * 0.43, 0.49, 0, 0.1, 0.86, 0.873);
    cyl(a, brass, i * 0.43, 0.69, 0, 0.435, 0.435, 0.103, 10).rotation.z = pi / 2;
  }
  box(a, gold, 0, 0.65, 0, 1.25, 0.11, 0.87);
  box(a, brass, 0, 0.59, 0.47, 0.3, 0.28, 0.1);
  ball(a, 0xfff585, 0, 0.62, 0.56, 0.091, 0.091, 0.069, 1, "lit");
  return bake(a);
}
function ground(g, x, z, w, d, y, k, c, t) {
  return quad(
    g,
    c,
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
    k,
    w / t,
    d / t,
  );
}
function ship(p, x, z, s) {
  let g = group(p, x, 0, z);
  g.scale.setScalar(s);
  cyl(g, wood, 0, 0.4, 0, 3.8, 2.52, 2.72, 10, "timber").scale.z *= 2.6;
  cyl(g, brass, 0, 1.66, 0, 3.88, 3.88, 0.28, 10).scale.z *= 2.6;
  for (let j of [-3.9, 3.5]) {
    cyl(g, wood, 0, 7.8, j, 0.16, 0.32, 13.3);
    beam(g, wood, -3.6, 13, j, 3.6, 13, j, 0.13);
    for (let i = 0; i < 8; i++) {
      let x = i * 0.8 - 3.2;
      quad(
        g,
        i % 2 ? 0xa42f2a : cream,
        [x, 13, j],
        [x + 0.8, 13, j],
        [x + 0.8, 7.6, j - 2.6],
        [x, 7.6, j - 2.6],
        "cloth",
      );
      quad(
        g,
        i % 2 ? 0xa42f2a : cream,
        [x, 7.6, j - 2.6],
        [x + 0.8, 7.6, j - 2.6],
        [x + 0.8, 4.2, j],
        [x, 4.2, j],
        "cloth",
      );
    }
  }
}
export function city(scene) {
  let g = group(scene);
  let ocean = ground(g, 0, 0, 700, 700, -0.68, "water", 0xffffff, 350);
  for (let [z, d] of [
    [-21, 156],
    [83, 32],
  ]) {
    box(g, 0x9c8177, 0, -1.088, z, 198, 2, d, "stone");
    ground(g, 0, z, 198, d, -0.068, "grass", 0xffffff, 9);
    for (let x of streets) ground(g, x, z, 15.8, d, 0.001, "pave", 0xf3eeeb, 6.6);
  }
  for (let z of streets) {
    ground(g, 0, z, 198, 15.6, 0.005, "pave", 0xf4eeeb, 6.6);
    for (let x of streets) {
      ground(g, x, z, 15.8, 15.8, 0.009, "pave", 0xfff9ea, 6.6);
      if (z === 0 || z === 42)
        for (let [r, c] of [
          [4.13, 0xa18b84],
          [3.86, 0xe1c6a9],
          [3.68, 0x98847e],
          [3.49, 0xf2e5d6],
        ])
          cyl(g, c, x, 0.013 + (5 - r) * 0.005, z, r, r, 0.007, 32, r < 3.6 ? "pave" : "");
    }
  }
  for (let x of streets) {
    box(g, stone, x, -0.42, 62, 12, 0.76, 12, "stone");
    ground(g, x, 62, 12, 11, 0.006, "pave", 0xf6e9d7, 6.6);
    for (let i of [-1, 1]) {
      let X = x + 5.88 * i;
      box(g, stone, X, 0.46, 62, 0.42, 0.94, 11, "stone");
      box(g, 0xddc6a8, X, 0.96, 62, 0.58, 0.135, 11.31);
      for (let z of [56.64, 67.36]) {
        box(g, stone, X, 0.71, z, 0.79, 1.41, 0.84);
        ball(g, gold, X, 1.5, z, 0.34);
      }
    }
  }
  for (let x of [-105, -63, -21, 21, 63, 105]) {
    block(x, 62, 30.52, 10, 9);
    waterways.push(x);
  }
  for (let i = 0; i < 104; i++)
    box(g, 0x6ad3ce, range(-99, 99), -0.655, range(57, 67), range(0.18, 1.5), 0.05, 0.069);
  for (let i = 0; i < 6; i++) ship(g, range(108, 150), i * 32 - 91, range(0.62, 1.24));
  for (let i = 0; i < 2; i++) ship(g, range(-80, 80), 119, 0.94);
  bake(g, false);
  castle(scene);
  for (let X of [-63, -21, 21, 63])
    for (let Z of [-63, -21, 21, 63]) {
      let b = group(scene),
        forest = X === -63 && Z <= 21,
        harbor = Z === 63,
        fancy = Math.abs(X) === 21 && Z === 21;
      if (!harbor && !(Z === -63 && Math.abs(X) === 21)) {
        for (let i of [-1, 1])
          for (let j of [-1, 0, 1]) {
            let x = X + i * 8.46,
              z = Z + j * 8.51;
            if (forest || (X === 63 && Z === 21 && j === 0) || (!fancy && rnd() < 0.17)) {
              tree(b, x, z, range(0.84, 1.57), rnd() > 0.66);
              continue;
            }
            let w = range(7.43, 8.48),
              d = range(7.3, 9.1);
            house(
              scene,
              x,
              z,
              (i * pi) / 2,
              w,
              d,
              range(5.85, 8.47),
              fancy && j === 1 ? (i === 1 ? 0xa53825 : 0x295880) : pick(roofColors),
              fancy || Math.abs(X) < 35,
            );
          }
        if (!forest)
          for (let j of [-1, 1]) {
            if (rnd() < 0.42) tree(b, X, Z + j * 9, 1.24);
            else house(scene, X, Z + j * 8.63, j === 1 ? 0 : pi, 7.45, 7.8, 7, pick(roofColors), false);
          }
        else
          for (let j = 0; j < 14; j++)
            tree(b, X + range(-5, 5), Z + range(-12, 12), range(0.76, 1.55), rnd() < 0.32);
      } else if (harbor) {
        for (let j of [-1, 1]) {
          house(scene, X + j * 7.41, 52, pi, 9.8, 7, 5.55, pick(roofColors), false);
          house(scene, X + j * 7.08, 72.58, 0, 9.8, 7.3, 6, pick(roofColors), false);
        }
        for (let j = 0; j < 8; j++) barrel(b, X + range(-2, 2), j % 2 ? 52 : 73, 0.88);
      } else for (let j of [-1, 1]) tree(b, X + Math.sign(X) * 8, Z + 9 * j, range(1.2, 1.65), true);
      for (let j = 0; j < 28; j++) flowers(b, X + range(-13.1, 13.1), Z + pick([12.83, -12.83]), 0.82);
      if (!fancy && !forest && !harbor) tree(b, X, Z, 1.41, rnd() < 0.4);
      bake(b);
    }
  for (let i of [-1, 1]) {
    let b = group(scene);
    for (let j = 0; j < 10; j++) {
      let t = j * 19 - 87;
      tree(b, t, i * 94, range(0.7, 1.44), rnd() < 0.24);
      if (i === -1 || j % 3 === 0) tree(b, i * 94, t, range(0.62, 1.6), rnd() < 0.42);
      if (i === -1) box(b, stone, -98, 1.25, t, 1.7, 2.6, 19, "stone");
      else {
        crate(b, 95, t, 1.4);
        barrel(b, 94, t + 1.6, 1.32);
      }
    }
    bake(b);
  }
  let m = group(scene);
  for (let [x, z, r, c] of [
    [-6.49, 26, 1, 0xca302d],
    [6.55, 17, -1, 0x17699a],
    [-6.56, 13, 1, 0xc38919],
    [6.4, -12, -1, 0x009385],
    [-35.41, 12, -1, 0xc53239],
    [35.62, -26, 1, 0x156c54],
    [77.55, 21, 1, 0xb64420],
    [-6.47, -28, 1, 0x2454a2],
    [47.62, 35, 0, 0x156d89],
  ])
    stall(m, x, z, r * pi * 0.5, c);
  for (let [x, z, s, f] of [
    [-8.5, 33.8, 1.26, false],
    [8.4, 29.9, 1.22, true],
    [-8.3, 18.3, 1.1, false],
    [7.65, 8.72, 1.09, false],
    [-7.6, -8, 1.25, true],
    [7.6, -21, 1.54, false],
    [-8, -33, 1.45, false],
    [8, -35, 1.25, true],
  ])
    tree(m, x, z, s, f);
  for (let i of [-1, 1]) {
    for (let j of [7.6, 22.26, 34.6, -9, -26, 48, 75]) {
      let x = i * 6.11;
      block(x, j, 0.83, 0.88, 1);
      block(x + i, j + 0.88, 0.96, 0.96, 1);
      barrel(m, x, j, range(0.76, 1.18));
      crate(m, x + i, j + 0.88, 0.96);
      if (j > 0) flowers(m, x - i * 0.63, j, 0.56);
    }
    for (let j of [31.74, 11.82, -17, 46.6]) {
      let a = group(m, i * 5.77, 0, j, (-i * pi) / 2);
      shade(a, 0, 0, 1.9, 1.65);
      block(i * 5.77, j, 0.21, 0.21, 4.6);
      cyl(a, wood, 0, 2.37, 0, 0.084, 0.144, 4.73);
      cyl(a, iron, 0, 0.38, 0, 0.18, 0.25, 0.76);
      ball(a, gold, 0, 4.84, 0, 0.19, 0.32, 0.19);
      box(a, wood, 0, 4.38, 0.68, 0.15, 0.15, 1.86);
      beam(a, wood, 0, 3.45, 0, 0, 4.42, 0.89, 0.074);
      light(a, 0, 3.91, 1.38, true);
      banner(group(a, 0, 0, 0.64, pi / 2), 0, 4.24, 0, i === 1 ? 0x195d91 : 0xa01e33, 2.32, 1.01);
    }
  }
  for (let [z, h] of [
    [20.5, 9.97],
    [-12.6, 7.42],
    [50.06, 5.9],
  ])
    flags(m, z, h);
  for (let z of [25, 31, -13])
    for (let i of [-1, 1]) {
      let a = group(m, 42, 0, z * i);
      flags(a, 0, 6.72);
    }
  for (let i = 0; i < 90; i++) flowers(m, pick([1, -1]) * range(5.34, 7.48), range(-36, 40), 0.35);
  for (let j = 0; j < 70; j++) {
    let x = pick([-1, 1]) * range(2.17, 6.15),
      z = range(8, 38);
    ball(m, pick([0x95764a, 0xe6a134, 0x9eab33]), x, 0.023, z, 0.065, 0.016, 0.12).rotation.y = rnd() * tau;
  }
  bake(m);
}
export function sky(scene) {
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      night: { value: 0 },
      top: { value: new T.Color(0x1571cc) },
      low: { value: new T.Color(0xffebcc) },
      mid: { value: new T.Color(0x68cefc) },
    },
    vertexShader:
      "varying vec3 dir;void main(){ dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 dir;uniform vec3 top,mid,low;uniform float night;
 void main(){
   vec3 v=normalize(dir);
   float h=max(0.,v.y);
   vec3 c=mix(low,mid,smoothstep(0.,.22,h));
   c=mix(c,top,smoothstep(.15,.63,h));
   float halo=max(0.,dot(v,normalize(vec3(.7,1.,.6))));
   c+=mix(vec3(1.,.65,.24),vec3(.42,.69,1.),night)*(pow(halo,16.)*.45+smoothstep(.9988,.9991,halo));
   if(night>0. && h>.12) {
     vec3 cell=v*47.;
     float star=fract(sin(dot(floor(cell),vec3(3.1,7.9,11.3)))*1452.36);
     float d=length(fract(cell)-.5);
     c+=night*smoothstep(.12,.34,h)*step(.66,star)*(1.-smoothstep(.025,.135,d))*.84;
   }
   gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  let dome = shape(scene, new T.SphereGeometry(425, 32, 24), skyMat);
  dome.castShadow = false;
  dome.renderOrder = -5;
  let mts = group(scene),
    clouds = group(scene);
  for (let i = 0; i < 80; i++) {
    let a = (i * tau) / 80,
      r = range(178, 223),
      x = sin(a) * r,
      z = cos(a) * r,
      h = range(41, 88),
      b = range(28, 66);
    cyl(mts, pick([0x4569a4, 0x6d7dc0, 0x467c9c]), x, h / 2 - 5, z, 1, b, h, 6);
    cyl(mts, 0xfaf5ef, x, h * 0.855 - 4, z, 0.7, b * 0.31, h * 0.304, 6);
  }
  for (let i = 0; i < 24; i++) {
    let a = rnd() * tau,
      r = range(134, 177),
      x = r * sin(a),
      z = r * cos(a),
      h = range(27, 65);
    for (let j = 0; j < 9; j++)
      ball(
        clouds,
        0xfff7f0,
        x + range(-21, 21),
        h + range(-5, 6),
        z + range(-12, 12),
        range(11, 24),
        range(6, 13),
        range(8, 22),
        1,
      );
  }
  bake(mts, false);
  bake(clouds, false);
  let birds = [];
  for (let i = 0; i < 19; i++) {
    let b = group(scene),
      w = [];
    for (let s of [-1, 1]) {
      let f = group(b);
      ball(f, 0x2b3146, s * 0.38, 0, 0, 0.53, 0.069, 0.17);
      w.push(f);
    }
    birds.push({ b, w });
  }
  const palette = [
    ["top", new T.Color(0x1263bd), new T.Color(0x080c2a)],
    ["mid", new T.Color(0x49bdfb), new T.Color(0x28366b)],
    ["low", new T.Color(0xffe6bf), new T.Color(0x9a6689)],
  ];
  return (t, p, night) => {
    dome.position.set(p.x, 0, p.z);
    clouds.rotation.y = t * 0.002;
    clouds.position.set(p.x * 0.62, 0, p.z * 0.62);
    for (let [i, { b, w }] of birds.entries()) {
      let a = 0.94 + i * 11 + t * 0.157,
        r = 34 + i * 1.9;
      b.position.set(sin(a) * r, 11 + i * 0.36 + sin(t * 0.6 + i), cos(a) * r - 11);
      b.rotation.y = pi / 2 + a;
      w[0].rotation.z = 0.22 + sin(i + 5 * t) * 0.48;
      w[1].rotation.z = -w[0].rotation.z;
    }
    skyMat.uniforms.night.value = night;
    for (const [k, day, dusk] of palette) skyMat.uniforms[k].value.copy(day).lerp(dusk, night);
  };
}
