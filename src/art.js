import * as T from "three";
export { T };
export const pi = Math.PI,
  tau = 2 * pi,
  sin = Math.sin,
  cos = Math.cos,
  clamp = (v, l, h) => Math.max(l, Math.min(v, h)),
  mix = (a, b, t) => a + (b - a) * t;
let seed = 70211;
export const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  pick = (a) => a[Math.floor(rnd() * a.length)],
  range = (lo, hi) => mix(lo, hi, rnd());
export function group(p, x = 0, y = 0, z = 0, turn = 0) {
  let a = new T.Group();
  p?.add(a);
  a.position.set(x, y, z);
  a.rotation.y = turn;
  return a;
}
export function canvas(w, h, fn) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn(c.getContext("2d"), w, h);
  return c;
}
export function tex(c, rep = 1) {
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const maps = {};
function grain(c, w, h, amt) {
  let data = c.getImageData(0, 0, w, h),
    v = data.data;
  for (let i = 0; i < v.length; i += 4) {
    let n = range(-amt, amt);
    for (let j = 0; j < 3; j++) v[i + j] += n;
  }
  c.putImageData(data, 0, 0);
}
export function textures(img) {
  maps.pave = tex(img);
  maps.water = tex(canvas(2, 2, (c) => c.fillRect(0, 0, 2, 2)));
  let prevSeed = seed;
  maps.hide = tex(
    canvas(384, 384, (c, w, h) => {
      c.fillStyle = "#fffbf6";
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 800; j++) {
        let x = rnd() * w,
          y = rnd() * h;
        c.strokeStyle = "#5e33280f";
        c.lineWidth = range(0.5, 2);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + rnd() * 21, y + rnd() * 21);
        c.stroke();
      }
      grain(c, w, h, 18);
    }),
  );
  seed = prevSeed;
  maps.grass = tex(
    canvas(512, 512, (c, w, h) => {
      c.fillStyle = "#87af45";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5600; i++) {
        c.fillStyle = pick(["#c5c53f36", "#4b853729", "#5e993420", "#e6ce6733"]);
        c.beginPath();
        c.ellipse(rnd() * 512, rnd() * 512, rnd() * 17, rnd() * 7, rnd(), 0, tau);
        c.fill();
      }
      grain(c, w, h, 11);
    }),
  );
  for (let type of ["slate", "stone", "timber", "plaster"])
    maps[type] = tex(
      canvas(512, 512, (c, w, h) => {
        c.fillStyle = "#fff5e3";
        c.fillRect(0, 0, w, h);
        let slate = type === "slate",
          timber = type === "timber",
          a = slate ? 32 : 64,
          b = slate ? 23.27 : 32;
        if (type === "stone" || slate) {
          c.fillStyle = "#827475";
          c.fillRect(0, 0, w, h);
          for (let row = 0; row <= (slate ? 22 : 16); row++)
            for (let col = -1; col < 512 / a; col++) {
              let x = a * col + ((row % 2) * a) / 2,
                y = row * b - b * 0.25,
                d = range(0.78, 1);
              let grad = c.createLinearGradient(x, y, x, y + b);
              for (let [t, v] of [
                [0, slate ? 135 : 252],
                [0.64, 233],
                [0.94, slate ? 255 : 218],
                [1, 139],
              ]) {
                let n = v * d;
                grad.addColorStop(t, "rgb(" + n + "," + n + "," + n + ")");
              }
              c.fillStyle = grad;
              c.beginPath();
              c.roundRect(x + 1, y, a - 1, b + (slate ? 6 : -1), slate ? [1, 1, 7, 7] : 4);
              c.fill();
            }
        } else {
          for (let j = 0; j < 900; j++) {
            c.fillStyle = pick(["#613b3013", "#fffbe922", "#956a4120"]);
            c.beginPath();
            c.ellipse(
              rnd() * w,
              rnd() * h,
              timber ? range(2, 70) : rnd() * 23,
              timber ? rnd() * 4 : rnd() * 20,
              timber ? 0 : rnd(),
              0,
              tau,
            );
            c.fill();
          }
        }
        grain(c, w, h, 9);
      }),
    );
  for (let k of ["crest", "lion", "cloth"]) {
    maps[k] = tex(
      canvas(256, 512, (c, w, h) => {
        c.fillStyle = "#fff";
        c.fillRect(0, 0, w, h);
        let g = c.createLinearGradient(0, 0, w, 0);
        for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, i % 3 === 0 ? "#ada9b1" : "#fff");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        grain(c, w, h, 5);
      }),
    );
  }
  maps.shade = tex(
    canvas(128, 128, (c) => {
      let g = c.createRadialGradient(64, 64, 5, 64, 64, 64);
      g.addColorStop(0, "#1b0c1ae0");
      g.addColorStop(0.55, "#1f102160");
      g.addColorStop(1, "#23152300");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  );
  maps.glow = tex(
    canvas(128, 128, (c) => {
      let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#fffaafed");
      g.addColorStop(0.17, "#ffb43888");
      g.addColorStop(0.42, "#ff9b2634");
      g.addColorStop(1, "#ff800000");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  );
}
export const breeze = { value: 0 };
function finishMaterial(m, k) {
  if (k === "fall" || k === "leaf" || k === "water") {
    m.customProgramCacheKey = () => k;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.windTime = breeze;
      shader.vertexShader =
        "uniform float windTime;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
 #include <begin_vertex>
 ${k !== "water" ? "transformed.x +=.055*sin(position.z*.96+position.x*.38+windTime*1.52);transformed.y+=.028*sin(position.x*1.3+windTime*1.8);" : ""}`,
        );
      if (k === "fall")
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>",
          `vec4 fol=texture2D(map,vMapUv);float sunlit=dot(fol.rgb,vec3(.27,.64,.09));diffuseColor.rgb*=.39+sunlit*1.8;`,
        );
      if (k === "water")
        shader.fragmentShader =
          "uniform float windTime;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            `
 vec2 w=vMapUv*43.0;
 float r=sin(w.y*7.0 + sin(w.x*2.7 + windTime*.94)*1.24+windTime*.7)+sin(w.y*7.11-w.x*.9+windTime);
 diffuseColor.rgb=mix(vec3(.016,.257,.324),vec3(.085,.62,.68),r*.23+.48)+vec3(.5)*smoothstep(1.87,2.,r);`,
          );
    };
  }
  return m;
}
const mats = new Map(),
  geos = new Map(),
  batches = new Map();
export function mat(color, key = "") {
  if (color?.isMaterial) return color;
  let id = color + "_" + key;
  if (!mats.has(id)) {
    let m =
      key === "lit" || key === "shade"
        ? new T.MeshBasicMaterial({ color })
        : key === "pave" || key === "cape"
          ? new T.MeshPhongMaterial({
              color,
              bumpMap: maps[key],
              bumpScale: key === "pave" ? 0.045 : 0.008,
              specular: key === "pave" ? 0x594e48 : 0x3e382b,
              shininess: key === "pave" ? 13 : 21,
            })
          : new T.MeshLambertMaterial({ color });
    if (maps[key]) m.map = maps[key];
    if (key === "shade") {
      m.transparent = true;
      m.depthWrite = false;
      m.opacity = 0.6;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
    }
    if (key === "cape" || key === "cloth" || key === "slate") m.side = T.DoubleSide;
    m.userData.key = key;
    mats.set(id, m);
  }
  return mats.get(id);
}
export function shape(p, geo, color, x = 0, y = 0, z = 0, key = "") {
  let m = new T.Mesh(geo, mat(color, key));
  p?.add(m);
  m.position.set(x, y, z);
  m.castShadow = key !== "shade" && key !== "lit";
  m.receiveShadow = true;
  return m;
}
const boxGeo = new T.BoxGeometry(),
  planeGeo = new T.PlaneGeometry();
export function box(p, c, x, y, z, w, h, d, k) {
  let m = shape(p, boxGeo, c, x, y, z, k);
  m.scale.set(w, h, d);
  return m;
}
export function plane(p, c, x, y, z, w, h, k) {
  let m = shape(p, planeGeo, c, x, y, z, k);
  m.scale.set(w, h, 1);
  return m;
}
export function shade(p, x, z, w, d, y = 0.026) {
  let m = plane(p, 0xffffff, x, y, z, w, d, "shade");
  m.rotation.x = -pi / 2;
  return m;
}
function geometry(id, fn) {
  if (!geos.has(id)) geos.set(id, fn());
  return geos.get(id);
}
export function ball(p, c, x, y, z, w, h = w, d = w, l = 0, k = "") {
  let m = shape(
    p,
    geometry("b" + l, () => (l < 0 ? new T.SphereGeometry(1, 12, 8) : new T.IcosahedronGeometry(1, l))),
    c,
    x,
    y,
    z,
    k,
  );
  m.scale.set(w, h, d);
  return m;
}
export function cyl(p, c, x, y, z, t, b, h, n = 10, k = "") {
  let v = Math.max(b, t),
    r = +(t / v).toFixed(3),
    s = +(b / v).toFixed(3);
  let m = shape(
    p,
    geometry("c" + [r, s, n], () => new T.CylinderGeometry(r, s, 1, n)),
    c,
    x,
    y,
    z,
    k,
  );
  m.scale.set(v, h, v);
  return m;
}
export function beam(p, c, x, y, z, X, Y, Z, r, s = r, n = 7, k) {
  let v = new T.Vector3(X - x, Y - y, Z - z),
    m = cyl(p, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, s, r, v.length(), n, k);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return m;
}
export function meshGeo(coords, uv, indices) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function quad(p, c, a, b, d, e, k = "", u = 1, v = 1) {
  return shape(
    p,
    meshGeo([...a, ...b, ...d, ...e], [0, 0, u, 0, u, v, 0, v], [0, 1, 2, 2, 3, 0]),
    c,
    0,
    0,
    0,
    k,
  );
}
export function glow(p, x, y, z, s = 1.6) {
  let m = new T.Sprite(
    new T.SpriteMaterial({
      map: maps.glow,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  m.scale.setScalar(s);
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
// Consolidate rigid surfaces by material. Keep joints and sprites independent.
const v = new T.Vector3(),
  nrm = new T.Matrix3(),
  world = new T.Matrix4(),
  col = new T.Color();
export function bake(root, cast = true) {
  let parts = new Map(),
    keep = [];
  root.traverse((o) => {
    if (o === root) return;
    o.updateMatrix();
    if (o.parent === root) o.matrixWorld.copy(o.matrix);
    else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    if (o.isSprite) {
      o.matrixWorld.decompose(o.position, o.quaternion, o.scale);
      keep.push(o);
      return;
    }
    if (!o.isMesh) return;
    let m = o.material,
      k = m.userData.key || "",
      g = o.geometry;
    if (!parts.has(k)) parts.set(k, { pos: [], norm: [], uv: [], rgb: [], idx: [] });
    let { pos, norm, uv, rgb, idx } = parts.get(k),
      base = pos.length / 3,
      att = g.attributes;
    world.copy(o.matrixWorld);
    nrm.getNormalMatrix(world);
    for (let i = 0; i < att.position.count; i++) {
      v.fromBufferAttribute(att.position, i).applyMatrix4(world);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(att.normal, i).applyNormalMatrix(nrm);
      norm.push(v.x, v.y, v.z);
      if (m.map) uv.push(att.uv.getX(i), att.uv.getY(i));
      if (att.color) col.fromBufferAttribute(att.color, i);
      else col.copy(m.color);
      rgb.push(col.r, col.g, col.b);
    }
    if (g.index) {
      for (let i of g.index.array) idx.push(i + base);
    } else for (let i = 0; i < att.position.count; i++) idx.push(base + i);
  });
  root.clear();
  for (let [k, d] of parts) {
    let geo = new T.BufferGeometry();
    for (let [name, a, size] of [
      ["position", d.pos, 3],
      ["normal", d.norm, 3],
      ["color", d.rgb, 3],
      ["uv", d.uv, 2],
    ])
      if (a.length) geo.setAttribute(name, new T.Float32BufferAttribute(a, size));
    geo.setIndex(d.idx);
    if (!batches.has(k)) {
      let m = mat(0xffffff, k).clone();
      m.vertexColors = true;
      batches.set(k, finishMaterial(m, k));
    }
    let m = shape(root, geo, batches.get(k));
    m.castShadow = cast && k !== "shade" && k !== "lit";
    m.receiveShadow = k !== "shade";
  }
  for (let o of keep) root.add(o);
  return root;
}
export const gold = 0xf5b84f,
  brass = 0xb36a24,
  iron = 0x394252,
  wood = 0x663424,
  lightwood = 0xa9602f,
  dark = 0x38212a,
  cream = 0xffe6ae,
  teal = 0x007e7b,
  blue = 0x214f99;
export function sigil(g, x, y, z, s, c = gold) {
  let a = group(g, x, y, z);
  a.scale.setScalar(s);
  for (let i of [-1, 1]) {
    beam(a, c, 0, -0.38, 0, i * 0.32, 0.05, 0, 0.026, 0.032);
    beam(a, c, i * 0.32, 0.05, 0, 0, 0.41, 0, 0.032, 0.018);
    for (let j = 0; j < 3; j++)
      beam(
        a,
        c,
        i * 0.08,
        -0.06 - j * 0.11,
        0.025,
        i * (0.56 - j * 0.1),
        0.3 - j * 0.17,
        0.025,
        0.059,
        0.004,
      );
  }
  ball(a, c, 0, 0, 0.04, 0.1, 0.26, 0.055);
  ball(a, cream, 0, 0.44, 0, 0.056, 0.09, 0.04);
}
