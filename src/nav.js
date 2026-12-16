import { canvas, pi, tau, sin, cos, clamp } from "./art.js";
import { collide, streets, trees, buildings, solids } from "./world.js";
const n = 101,
  at = (x, z) => clamp(Math.round(x / 2) + 50, 0, 100) + n * clamp(Math.round(z / 2) + 50, 0, 100);
const cvt = (i) => ({ x: ((i % n) - 50) * 2, z: (((i / n) | 0) - 50) * 2 });
const near = (x, z, arr) => {
  let id = at(x, z),
    min = 1e6,
    c = -1;
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      let b = id + i + j * n;
      if (!arr[b]) continue;
      let v = cvt(b),
        d = (v.x - x) ** 2 + (v.z - z) ** 2;
      if (d < min) {
        min = d;
        c = b;
      }
    }
  return c;
};
export function nav() {
  let pass = new Uint8Array(n * n),
    q = new Int32Array(n * n),
    route = new Int32Array(n * n),
    prev = -1;
  for (let i = 0; i < pass.length; i++) {
    let { x, z } = cvt(i);
    pass[i] = +!collide(x, z, 0.51);
  }
  function build(p) {
    let id = near(p.x, p.z, pass);
    if (id === prev) return;
    prev = id;
    route.fill(0);
    if (id < 0) return;
    let l = 0,
      r = 1;
    q[0] = id;
    route[id] = id;
    while (l < r) {
      let c = q[l++];
      for (let off of [1, -1, n, -n, 1 + n, 1 - n, n - 1, -1 - n]) {
        let k = c + off;
        if (!pass[k] || route[k]) continue;
        if (
          Math.abs(off) !== 1 &&
          Math.abs(off) !== n &&
          (!pass[c + Math.sign(off) * n] || !pass[k - Math.sign(off) * n])
        )
          continue;
        q[r++] = k;
        route[k] = c;
      }
    }
  }
  function next(v, p) {
    if (clear(v, p)) return p;
    build(p);
    let a = near(v.x, v.z, route);
    if (a < 0) return p;
    let target = cvt(a);
    for (let i = 0; i < 6; i++) {
      let b = route[a];
      if (!b || b === a || !clear(v, cvt(b))) break;
      a = b;
      target = cvt(a);
    }
    return target;
  }
  function path(v, p) {
    if (clear(v, p)) return [v, p];
    build(v);
    let a = near(p.x, p.z, route),
      pts = [p];
    if (a < 0) return [];
    for (let i = 0; i < 230 && a !== prev; i++) {
      pts.push(cvt(a));
      a = route[a];
    }
    pts.push(v);
    return pts.reverse();
  }
  return { next, path };
}
export function clear(a, b) {
  let dx = b.x - a.x,
    dz = b.z - a.z;
  for (let i of solids) {
    let u = dx || 0.00001,
      v = dz || 0.00001,
      s = (i.l - 0.32 - a.x) / u,
      t = (i.r + 0.32 - a.x) / u,
      e = (i.t - 0.32 - a.z) / v,
      f = (i.b + 0.32 - a.z) / v;
    if (Math.max(0, Math.min(s, t), Math.min(e, f)) < Math.min(1, Math.max(s, t), Math.max(e, f)))
      return false;
  }
  return true;
}
export function atlas() {
  return canvas(1248, 1248, (c) => {
    c.scale(6, 6);
    c.translate(104, 104);
    c.fillStyle = "#387c89";
    c.fillRect(-104, -104, 208, 208);
    c.fillStyle = "#99a164";
    c.fillRect(-99, -99, 198, 198);
    for (let a of streets) {
      c.fillStyle = "#c8ad74";
      c.fillRect(-99, a - 7, 198, 14);
      c.fillRect(a - 7, -99, 14, 198);
      c.fillStyle = "#edd19b";
      c.fillRect(-99, a - 5, 198, 10);
      c.fillRect(a - 5, -99, 10, 198);
    }
    c.fillStyle = "#497e8c";
    c.fillRect(-99, 57, 198, 10);
    for (let a of streets) {
      c.fillStyle = "#f0cca0";
      c.fillRect(a - 5.8, 56.5, 11.6, 11);
      c.fillStyle = "#734b31";
      for (let i of [-1, 1]) c.fillRect(a + 5.4 * i, 56.5, 0.65, 11);
    }
    c.lineWidth = 0.46;
    c.strokeStyle = "#553424";
    for (let b of buildings) {
      let { l, t, w, d } = b;
      c.fillStyle = "#77473577";
      c.fillRect(l + 0.71, t + 0.75, w, d);
      c.fillStyle = l > 0 ? "#a56b47" : "#ae6340";
      c.fillRect(l, t, w, d);
      c.strokeRect(l, t, w, d);
      c.fillStyle = "#d99562";
      c.fillRect(l + 0.3, t + 0.3, w - 0.6, d * 0.48);
      c.beginPath();
      c.moveTo(l, t);
      c.lineTo(l + 1, t + d / 2);
      c.lineTo(l + w - 1, t + d / 2);
      c.lineTo(l + w, t);
      c.stroke();
    }
    for (let a of trees) {
      c.fillStyle = "#536430";
      c.beginPath();
      c.arc(a.x, a.z, 3 * a.s, 0, tau);
      c.fill();
      c.fillStyle = "#839441";
      c.beginPath();
      c.arc(a.x - 0.5, a.z - 0.6, 2.38 * a.s, 0, tau);
      c.fill();
    }
    for (let j = 0; j < 32000; j++) {
      c.fillStyle = j % 2 ? "#55341f13" : "#fff3b319";
      c.fillRect(Math.random() * 208 - 104, Math.random() * 208 - 104, 0.42, 0.49);
    }
  });
}
export function sketch(canvas, base, p, cam, pts, target, pins, guards, big = false) {
  let c = canvas.getContext("2d"),
    d = canvas.width,
    h = d / 2,
    u = d / (big ? 208 : 92),
    s = d / (big ? 700 : 200);
  c.save();
  c.fillStyle = "#356875";
  c.fillRect(0, 0, d, d);
  c.translate(h, h);
  c.scale(u, u);
  if (!big) c.translate(-p.x, -p.z);
  c.drawImage(base, -104, -104, 208, 208);
  if (pts.length) {
    c.beginPath();
    for (let a of pts) c.lineTo(a.x, a.z);
    c.lineWidth = 1.6;
    c.strokeStyle = "#9f451d";
    c.stroke();
    c.lineWidth = 0.95;
    c.strokeStyle = "#ffdc36";
    c.stroke();
  }
  function pin(a) {
    let { x, z, label, color } = a;
    if (!big && a === target) {
      let k = Math.max(1, Math.hypot(x - p.x, z - p.z) / 40);
      x = p.x + (x - p.x) / k;
      z = p.z + (z - p.z) / k;
    }
    c.save();
    c.translate(x, z);
    c.scale(s / u, s / u);
    c.beginPath();
    c.arc(0, 0, label ? (big ? 12 : 9) : 3.75, 0, tau);
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = "#3a201a";
    c.lineWidth = 1.6;
    c.stroke();
    if (label) {
      c.fillStyle = "#291617";
      c.font = "bold " + (big ? 17 : 14) + "px Georgia";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(label, 0, 0.8);
    }
    c.restore();
  }
  for (let a of pins) pin(a);
  for (let a of guards) if (a.active && a.stun <= 0) pin({ ...a, color: "#ee2821" });
  if (target) pin(target);
  c.translate(p.x, p.z);
  c.rotate(cam);
  c.scale(s / u, s / u);
  c.beginPath();
  c.moveTo(0, -12);
  c.lineTo(8, 9);
  c.lineTo(0, 5);
  c.lineTo(-8, 9);
  c.closePath();
  c.fillStyle = "#faf9ea";
  c.strokeStyle = "#17282b";
  c.lineWidth = 2.3;
  c.stroke();
  c.fill();
  c.restore();
}
