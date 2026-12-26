import { run, drive, inertia, damp, follow, ease, local } from "./motion.js";
import { board, seated } from "./boarding.js";
import { wyvern } from "./skybeast.js";
import { nav, clear, atlas, sketch } from "./nav.js";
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
  textures,
  breeze,
} from "./art.js";
import {
  city,
  sky,
  collide,
  streets,
  solids,
  buildings,
  trees,
  waterways,
  district,
  chest,
} from "./world.js";
import { person, horse } from "./actors.js";
const $ = (s) => document.getElementById(s),
  view = $("view");
const img = new Image();
img.src = "data:image/jpeg;base64,__PAVE__";
const leaf = new Image(),
  cape = new Image();
leaf.src = "data:image/jpeg;base64,__LEAF__";
cape.src = "data:image/jpeg;base64,__CAPE__";
Promise.all([img.decode(), leaf.decode(), cape.decode()])
  .then(main)
  .catch((e) => {
    console.error(e);
    document.body.innerHTML =
      '<div style="font:22px Georgia;color:white;padding:12%">Kronhafen braucht WebGL 2. Bitte öffne die HTML-Datei in einem aktuellen Browser mit eingeschalteter Grafikbeschleunigung.<br>' +
      e +
      "</div>";
  });
function main() {
  textures(img);
  maps.leaf = tex(leaf);
  maps.fall = maps.leaf;
  maps.cape = tex(cape);
  let R = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  let scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.055, 520);
  const twilight = new T.Color(0x9cadff),
    moon = new T.Color(0xa6c8ff),
    mist = new T.Color(0x494e83);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let hemi = new T.HemisphereLight(0xfffaff, 0xb29b9c, 1.57),
    sun = new T.DirectionalLight(0xffe6bc, 2.14);
  scene.add(hemi, sun, sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 161 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.027;
  sun.shadow.bias = -0.00022;
  scene.fog = new T.FogExp2(0xffebdc, 0.006);
  const weather = sky(scene);
  city(scene);
  const dragon = wyvern(scene);
  let P = { x: 0, z: 34, y: 0, turn: 0 },
    t = 0,
    cam = 0,
    pitch = 0.091;
  let kael = person(scene, "hero"),
    mara = person(scene, "mara");
  const pos = (x, z) => ({ x, z }),
    dist = (a, b = P) => Math.hypot(a.x - b.x, a.z - b.z),
    angle = (a, b) => Math.atan2(b.x - a.x, a.z - b.z),
    wrap = (a) => Math.atan2(sin(a), cos(a)),
    turn = (a, b, f) => a + wrap(b - a) * f;
  const GPS = nav(),
    base = atlas(),
    keys = {},
    key = (k) => (keys[k] ? 1 : 0);
  const sites = {
    mara: pos(-2.61, 21.5),
    coach: pos(39, 4),
    brin: pos(82, 39),
    office: pos(43, -40),
    prison: pos(-42, -39),
    vault: pos(0, -52),
    press: pos(-82, 2),
    race: pos(-39, 41),
    inn: pos(4, 45),
    stable: pos(-41, 84),
    ghost: pos(5, 84),
    fence: pos(85, 82),
    post: pos(-83, 42),
    seal: pos(83, -42),
    wood: pos(-84, -83),
    bridge: pos(42, 70),
    tower: pos(-1, 1),
  };
  const saveKey = "kronhafen-raben-v1";
  let S = {
    stage: 0,
    coins: 85,
    xp: 0,
    hp: 100,
    mana: 100,
    pots: 3,
    clock: 9.25,
    role: 0,
    quiet: false,
    horse: false,
    armor: false,
    shoe: false,
    horseQuest: 0,
    mail: 0,
    bells: 0,
    best: 0,
    ending: "",
    coinsFound: [],
    good: 0,
    bad: 0,
    tavern: false,
    income: 0,
    contract: null,
    deliveries: 0,
    volume: 1,
    quality: 2,
    x: 0,
    z: 34,
  };
  let persistent = true;
  try {
    let stored = localStorage.getItem(saveKey);
    if (stored) Object.assign(S, JSON.parse(stored));
  } catch {
    persistent = false;
  }
  if (!collide(S.x, S.z, 0.38)) {
    P.x = S.x;
    P.z = S.z;
    cam = P.turn = Number(S.cam) || 0;
  }
  const cap = () => 100 + (S.armor ? 40 : 0) + level() * 5 - 5,
    level = () => 1 + Math.floor(S.xp / 120),
    rep = () =>
      S.good > S.bad + 1
        ? "Volksheld"
        : S.bad > S.good + 2
          ? "Schrecken der Stadt"
          : S.good === S.bad
            ? "Unbeschriebenes Blatt"
            : "Grauer Rabe";
  let panel = "",
    noticeUntil = 0,
    wanted = 0,
    escape = 0,
    hurt = 0,
    ride = null,
    motion = inertia(),
    jump = 0,
    dash = 0,
    stealth = 0,
    cast = 0,
    zoom = 1,
    custom = null,
    started = false,
    saveAt = 0,
    cd = [0, 0, 0, 0],
    action = null,
    aimHeld = false,
    focus = null,
    lookUntil = 0,
    braking = false,
    feedback = 0,
    landing = 0,
    walk = 0,
    stuck = 0;
  let job = null,
    thief = null,
    eventAt = 36,
    thiefTime = 0;
  const team = [kael, mara],
    home = { ...sites.mara, rot: pi + 0.22, phase: 0 },
    guards = [],
    crowd = [],
    cars = [],
    fixed = [],
    loot = [],
    fx = [];
  function persist() {
    if (!persistent || action) return;
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({
          ...S,
          x: P.x,
          z: P.z,
          cam,
          hp: Math.max(1, S.hp),
          car: ride?.id ?? null,
          cars: cars.map(({ x, z, a, owned, leg, axle }) => ({ x, z, a, owned, leg, axle })),
          wanted,
        }),
      );
    } catch {
      persistent = false;
    }
  }
  function note(text, dur = 3) {
    $("notice").textContent = text;
    noticeUntil = t + dur;
    $("notice").style.opacity = 1;
  }
  function reward(n, xp = 35, txt = "Auftrag erfüllt") {
    let old = level();
    S.coins += n;
    S.xp += xp;
    S.hp = Math.min(cap(), S.hp + 18);
    tone("win");
    note(txt + "  ·  +" + n + " Gold" + (level() > old ? "  ·  Stufe " + level() : "  ·  +" + xp + " EP"), 4);
    persist();
  }
  function place(actor, x, z, a) {
    actor.root.position.set(x, 0, z);
    actor.root.rotation.y = -a;
    return actor;
  }
  function inhabit(loc, kind, rot = pi) {
    let a = place(person(scene, kind), loc.x, loc.z, rot);
    fixed.push({ obj: a, loc, rot });
    return a;
  }
  inhabit(sites.brin, "brin", -pi / 2);
  inhabit(sites.post, "folk", pi / 2);
  inhabit(sites.race, "folk", 0.9);
  inhabit(sites.stable, "folk", 0.11);
  inhabit(sites.ghost, "folk", 0);
  inhabit(sites.inn, "folk", -1.8);
  inhabit(sites.fence, "folk", -pi / 2);
  let voss = inhabit(sites.vault, "voss"),
    printer = inhabit(sites.press, "folk", 1.57),
    brother = inhabit(sites.prison, "folk", 0);
  const vault = chest(scene, 0, -52),
    boxOffice = chest(scene, 43, -40),
    chestSeal = chest(scene, 83, -42);
  for (let [x, z] of [
    [-21, 0],
    [22, 42],
    [-41, -84],
    [83, 22],
    [68, -84],
    [0, 92],
    [-84, 79],
    [41, -11],
    [-93, -36],
    [25, -41],
    [84, -88],
    [-42, 20],
  ]) {
    let idx = loot.length,
      obj = chest(scene, x, z);
    obj.visible = !S.coinsFound.includes(idx);
    loot.push({ x, z, obj, idx });
  }
  function vehicle(x, z, a, wagon, color, label) {
    let id = cars.length,
      obj = horse(scene, wagon, color),
      data = S.cars?.[id] || {};
    let v = { x, z, a, id, obj, wagon, label, owned: false, phase: 0, travel: 0, axle: 0, ...data };
    cars.push(v);
    place(obj, v.x, v.z, v.a);
    return v;
  }
  let own = vehicle(3.92, 26, 2.24, false, 0xab5530, "Rost"),
    tax = vehicle(39, 4, pi, true, 0x513237, "Zollkutsche"),
    queen = vehicle(-84, -83, pi * 0.61, false, 0xffe6c6, "Königin"),
    spare = vehicle(44, 37, pi, false, 0x603429, "Fuchs");
  for (let [x, z, a, w] of [
    [-3, -31, pi, 1],
    [84, 1, 0, 0],
    [-45, 11, 0, 1],
    [-81, 25, pi, 0],
    [-44, 73, pi, 0],
    [39, 86, 0.5, 1],
    [2, 72, pi, 0],
    [74, -41, -pi / 2, 1],
    [-63, 39, -pi / 2, 0],
  ])
    vehicle(x, z, a, !!w, pick([0x784132, 0x733727, 0x36303b]), w ? "Handelskutsche" : "Reitpferd");

  const lanes = [
    [
      [-42, 0],
      [42, 0],
      [42, 42],
      [-42, 42],
    ],
    [
      [84, 42],
      [84, -42],
      [-42, -42],
      [-42, 42],
    ],
    [
      [0, 84],
      [84, 84],
      [84, 0],
      [0, 0],
    ],
    [
      [-84, -42],
      [-84, 84],
      [-42, 84],
      [-42, -42],
    ],
  ];
  const traffic = lanes.map((route, i) => {
    let [x, z] = route[0],
      v = vehicle(
        x,
        z,
        0,
        true,
        [0x9a6632, 0xb0834d, 0x522c26, 0x704024][i],
        ["Gewürzwagen", "Münztransport", "Nachtpost", "Weinfasswagen"][i],
      );
    v.leg = v.leg ?? 1;
    v.route = route;
    v.driver = person(scene, "folk", i % 2 ? 0x325866 : 0x9c5d31);
    v.driver.shadow.visible = false;
    v.phase = i;
    v.spd = 3.45 + i * 0.58;
    return v;
  });
  // Append to keep the vehicle IDs of existing saves stable.
  vehicle(3.2, 14.4, Math.PI, true, 0x84472d, "Marktkutsche");
  for (const v of cars) {
    if (!v.wagon) continue;
    if (!v.driver) v.driver = person(scene, "folk", v === tax ? 0x23488d : 0x9a4c26);
    v.driver.root.scale.setScalar(0.96);
  }
  ride = cars[S.car] ?? null;
  if (ride) {
    P.turn = ride.a;
    motion.axle = ride.axle || 0;
    motion.gait = ride.phase;
    motion.travel = ride.travel;
  }
  function runCart(v, dt) {
    let [x, z] = v.route[v.leg],
      next = { x, z },
      a = angle(v, next);
    if (dist(next, v) < 0.7) {
      v.leg = (v.leg + 1) % v.route.length;
      return;
    }
    v.a = turn(v.a, a, Math.min(dt * 5, 1));
    let stopped = dist(v) < 4.7 && Math.abs(wrap(angle(v, P) - a)) < 1.6,
      speed = stopped ? 0 : v.spd;
    v.speed = damp(v.speed || 0, speed, stopped ? 9 : 4, dt);
    speed = v.speed;
    v.x += sin(a) * speed * dt;
    v.z -= cos(a) * speed * dt;
    v.travel += speed * dt;
    v.phase += speed * dt * 1.65;
    v.driver.root.visible = v.obj.root.visible;
    if (!v.obj.root.visible) return;
    place(v.obj, v.x, v.z, v.a);
    v.obj.pose(v.phase, speed, { clock: t, travel: v.travel });
    seated(v, v.driver, t, speed, { look: 0.22 * sin(t * 1.75) });
  }
  function contract() {
    let v = traffic.find((v) => v.id === S.contract);
    if (!v) return null;
    return {
      v,
      dest: v === ride ? sites.fence : v,
      title: v === ride ? "Zurück zum Hehler" : v.label + " stehlen",
    };
  }
  function fence() {
    if (ride && !(ride === queen || (ride === own && S.horse) || (ride === tax && S.stage <= 2)))
      return sell();
    if (contract()) {
      custom = { id: "cargo", name: contract().title };
      return note("Auftrag markiert. Übernimm den Wagen mit E.");
    }
    let available = traffic.filter((v) => !v.owned);
    if (!available.length) return note("Bring dem Hehler eine deiner gestohlenen Kutschen.");
    let v = available[S.deliveries % available.length];
    dialog(
      15,
      "Krumme Geschäfte · Salzkai",
      "Eine heiße Lieferung",
      "„Die Krone hat ihre Finger in jedem Fass. Hol mir den Wagen mit diesem Namen, dann teile ich den Gewinn mit dir.“<br><br><b>" +
        v.label +
        " · 180 Gold</b><br>Stell dich dem Wagen in den Weg und drücke E.",
      [
        [
          "Auftrag annehmen",
          () => {
            S.contract = v.id;
            custom = { id: "cargo", name: contract().title };
            close();
          },
        ],
        ["Später", close],
      ],
    );
  }
  for (let i = 0; i < 42; i++) {
    let road = pick(streets),
      a = i % 2 === 0;
    if (i < 5) road = 0;
    let xz = i < 5 ? [10, 1, -7, -13, 15][i] : range(-85, 85),
      side = pick([-1, 1]) * range(2.6, 4.27),
      obj = person(scene, "folk");
    if (i < 5) {
      a = true;
      side = [-3.85, 3.8, -3.12, 1.9, 3.33][i];
    }
    crowd.push({
      x: a ? road + side : xz,
      z: a ? xz : road + side,
      obj,
      axis: a,
      sign: pick([-1, 1]),
      spd: range(0.64, 1.52),
      phase: rnd() * 9,
      wait: rnd() * 2,
      scared: 0,
    });
  }
  for (let i = 0; i < 7; i++) {
    let obj = person(scene, "guard");
    obj.halo = group(obj.root, 0, 2.1, 0);
    obj.halo.visible = false;
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * pi) / 3;
      const star = group(obj.halo, 0.35 * sin(a), 0.058 * cos(a), 0.35 * cos(a));
      for (let j = 0; j < 2; j++)
        box(star, 0xffd26b, 0, 0, 0, 0.045, 0.18, 0.045, "lit").rotation.z = (j * pi) / 2;
    }
    obj.root.visible = false;
    guards.push({ obj, x: 0, z: 0, stun: 0, active: false, phase: 0 });
  }
  let streetThief = person(scene, "folk", 0x5c315e);
  streetThief.root.visible = false;
  function freeSpot(p, min, max, r = 0.49) {
    for (let i = 0; i < 80; i++) {
      let a = Math.random() * tau,
        d = mix(min, max, Math.random()),
        q = pos(p.x + sin(a) * d, p.z + cos(a) * d);
      if (!collide(q.x, q.z, r)) return q;
    }
    return { ...p };
  }
  function heat(amount, set = false) {
    wanted = clamp(set ? amount : wanted + amount, 0, 6);
    escape = 0;
    for (let [i, g] of guards.entries()) {
      if (!wanted || i > wanted) {
        g.active = false;
        g.obj.root.visible = false;
        continue;
      }
      if (!g.active) {
        Object.assign(g, freeSpot(P, 10, 19), { active: true, stun: 0, phase: 0, off: 0 });
        g.obj.root.visible = true;
      }
    }
    if (wanted) tone("danger");
  }

  function flee() {
    heat(0, true);
    S.xp += 12;
    note("Wachen abgehängt  ·  +12 EP");
    tone("win");
  }
  function resetMotion() {
    motion = inertia();
    walk = jump = dash = P.y = 0;
    focus = null;
    aimHeld = braking = false;
  }
  function dismount() {
    // Immediate return is reserved for dialogue/mission resets.
    if (!ride) return;
    let q = freeSpot(P, 1.64, 2.36);
    P.x = q.x;
    P.z = q.z;
    ride = null;
    resetMotion();
  }
  function climbDown() {
    if (!ride || action) return;
    if (Math.abs(motion.speed) > 2) {
      braking = true;
      return;
    }
    braking = false;
    const act = board(ride, team[S.role], true, collide);
    if (collide(act.landing.x, act.landing.z, 0.39)) return note("Hier ist zu wenig Platz zum Absteigen.");
    action = act;
    resetMotion();
  }
  function mount(v) {
    if (action || ride === v) return;
    if (ride) {
      note("Steige zuerst mit R ab.");
      return;
    }
    if (P.y > 0) return;
    const act = board(v, team[S.role], false, collide);
    action = act;
    resetMotion();
    v.speed = 0;
    if (act.occupied) {
      for (const f of crowd) if (dist(f, v) < 8) f.scared = 3.9;
    }
  }
  function finishBoarding(act) {
    const v = act.v;
    action = null;
    resetMotion();
    if (act.leaving) {
      ride = null;
      Object.assign(P, act.landing, { turn: -team[S.role].root.rotation.y });
      landing = 0.17;
      lookUntil = t + 0.5;
      persist();
      return;
    }
    ride = v;
    if (act.driver) v.fled = act.flee;
    Object.assign(P, { x: v.x, z: v.z, turn: v.a });
    motion.axle = v.axle;
    motion.gait = v.phase;
    motion.travel = v.travel;
    cam = v.a;
    lookUntil = t;
    if (!v.owned && !(v === own && S.horse)) {
      v.owned = true;
      if (v !== queen || S.horseQuest !== 1) {
        S.bad++;
        heat(v === tax ? 2 : 1);
        note(
          v.wagon
            ? "„Haltet den Dieb! Das ist meine Kutsche!“"
            : v.label + " gestohlen!  ·  Schüttle die Wache ab.",
        );
      }
    } else if (!job) note(v.wagon ? "Auf dem Kutschbock" : "Im Sattel", 1.3);
    if (v === tax && S.stage === 1) advance(2);
    if (v.id === S.contract) custom = { id: "cargo", name: "Zurück zum Hehler" };
    persist();
  }
  function boardBeat(kind, q) {
    if (kind === "grab") {
      play(236, 0.12, 0.08, "triangle", 0, 91);
      play(580, 0.11, 0.027, "sine", 0.03, 270);
    }
    if (kind === "pull") {
      play(159, 0.31, 0.06, "triangle", 0, 71);
      play(310, 0.23, 0.041, "sine", 0.02, 120);
    }
    if (kind === "fall" || kind === "land") {
      play(92, 0.29, 0.135, "triangle", 0, 34);
      play(153, 0.18, 0.045, "triangle", 0.09, 45);
      dust(q, 1.3);
      feedback = 0.14;
    }
    if (kind === "board" || kind === "seat") {
      play(129, 0.17, 0.075, "triangle", 0, 65);
      play(486, 0.099, 0.022, "sine", 0.025, 352);
    }
  }
  function switchRole() {
    if (action) return;
    if (S.stage < 1) return note("Sprich zuerst mit Mara am Goldmarkt.");
    S.role = 1 - S.role;
    note(S.role ? "Mara  ·  Flammenkreis und langer Rauch" : "Kael  ·  Kettenblitz und schneller Sprint");
    tone("click");
    burst(P, 0xfed373);
    persist();
  }
  function callHorse() {
    if (action) return;
    if (ride) return climbDown();
    if (!S.horse)
      return note("Hol dir ein Pferd im Handel [B] oder am Stall. Fremde Pferde stiehlst du mit E.", 4);
    let q = freeSpot(P, 1.5, 2.8, 0.72);
    Object.assign(own, q, { a: cam, owned: true });
    mount(own);
  }
  function burst(p, c, size = 1) {
    let g = group(scene, p.x, 0.15, p.z);
    for (let i = 0; i < 20; i++) {
      let a = i * 2.4,
        r = Math.random() * 0.92;
      ball(g, c, sin(a) * r, Math.random() * 1.8, cos(a) * r, 0.037, 0.109, 0.041, 0, "lit");
    }
    let ring = shape(g, new T.TorusGeometry(1, 0.024, 5, 44), c, 0, 0.045, 0, "lit");
    ring.rotation.x = pi / 2;
    fx.push({ g: bake(g, false), born: t, size, span: 0.57 });
  }
  function magic(i) {
    if (action) return;
    if (cd[i] > 0) return;
    if (i === 3) {
      if (!S.pots) return note("Kaufe Tränke im Handel [B].");
      if (S.hp >= cap()) return note("Deine Gesundheit ist voll.");
      S.pots--;
      S.hp = clamp(S.hp + 66, 0, cap());
      cd[i] = 4;
      tone("win");
      burst(P, 0x75ed79);
      return;
    }
    let cost = [14, 18, 30][i];
    if (S.mana < cost) return note("Zu wenig Mana", 1);
    S.mana -= cost;
    cd[i] = [0.68, 2.2, 12][i];
    tone("magic");
    if (i === 1) {
      dash = 0.34;
      burst(P, 0xffc346);
      return;
    }
    if (i === 2) {
      stealth = S.role ? 7 : 5;
      burst(P, 0xb372ff, 3.8);
      note("Im Schatten  ·  Die Wachen verlieren deine Spur.", 2);
      return;
    }
    cast = 0.34;
    let targets = [...guards.filter((g) => g.active && g.stun <= 0), ...(thief ? [thief] : [])]
      .filter((g) => dist(g) < (S.role ? 9 : 17) && clear(P, g))
      .sort((a, b) =>
        a === focus
          ? -1
          : b === focus
            ? 1
            : dist(a) +
              Math.abs(wrap(angle(P, a) - cam)) * 6 -
              dist(b) -
              Math.abs(wrap(angle(P, b) - cam)) * 6,
      );
    let color = S.role ? 0xff7025 : 0x79ecff;
    if (!targets.length) {
      let end = pos(P.x + sin(cam) * 10, P.z - cos(cam) * 10);
      targets.push(end);
      if (!thief && !wanted) {
        heat(1);
        S.bad++;
        note("Verbotene Magie! Die Wache ist alarmiert.");
      }
    }
    if (S.role) burst(P, color, 5);
    for (let g of targets.slice(0, S.role ? 8 : 2)) {
      // Anchor the spell to the casting hand throughout a sidestep or retreat.
      const arc = group(scene);
      const segments = Array.from({ length: 10 }, () => cyl(arc, color, 0, 0, 0, 0.052, 0.044, 1, 6, "lit"));
      const flash = glow(arc, 0, 0, 0, 1.35);
      flash.material.color.setHex(color);
      const up = new T.Vector3(0, 1, 0),
        end = new T.Vector3(g.x, 1.44, g.z);
      fx.push({
        g: arc,
        born: t,
        span: 0.3,
        update(u) {
          const hand = team[S.role].elbows[1].localToWorld(new T.Vector3(0, -0.367, 0));
          flash.position.copy(hand);
          flash.material.opacity = 1 - u * u;
          let prev = hand;
          for (const [i, part] of segments.entries()) {
            const q = (i + 1) / segments.length;
            const point = hand.clone().lerp(end, q);
            const flicker = sin(q * pi),
              phase = i * 19 + Math.floor(u * 6) * 4;
            point.x += flicker * 0.23 * sin(phase * 4.8);
            point.y += flicker * (0.64 + 0.31 * cos(phase * 2.7));
            point.z += flicker * 0.16 * cos(phase);
            part.position.lerpVectors(prev, point, 0.5);
            const radius = 0.052 * (1 - u * u);
            part.scale.set(radius, prev.distanceTo(point) + 0.025, radius);
            part.quaternion.setFromUnitVectors(up, point.clone().sub(prev).normalize());
            prev = point;
          }
        },
      });
      burst(g, color);
      if (g === thief) {
        recover();
        continue;
      }
      if (g.active) {
        g.stun = 6.2;
        S.xp += 4;
      }
    }
  }
  function shove(o, dx, dz, r = 0.425) {
    let x = o.x,
      z = o.z;
    if (!collide(o.x + dx, o.z, r)) o.x += dx;
    if (!collide(o.x, o.z + dz, r)) o.z += dz;
    return Math.hypot(x - o.x, z - o.z);
  }
  function seek(g, p, speed, dt) {
    let n = GPS.next(g, p),
      a = angle(g, n);
    g.rot = turn(g.rot ?? a, a, Math.min(1, dt * 10));
    let d = shove(g, sin(a) * speed * dt, -cos(a) * speed * dt, 0.31);
    g.phase += d * 2.06;
    g.off = d < dt * 0.15 ? (g.off || 0) + dt : 0;
    if (g.off > 2.6 && dist(g) > 14) {
      Object.assign(g, freeSpot(P, 13, 20));
      g.off = 0;
    }
    return d / dt;
  }
  function danger(dt) {
    let seen = false;
    for (let g of guards) {
      if (!g.active) continue;
      g.stun -= dt;
      let d = dist(g);
      let speed = stealth > 0 || g.stun > 0 || d < 1.38 ? 0 : seek(g, P, 4.2 + wanted * 0.38, dt);
      place(g.obj, g.x, g.z, g.rot || 0);
      const stagger = ease(0, 0.16, 6.2 - g.stun) * ease(0, 0.52, g.stun);
      const flinch = sin(pi * ease(0, 0.34, 6.2 - g.stun));
      g.obj.pose(g.phase, speed, false, 0, false, {
        clock: t,
        duck: stagger,
        alarm: flinch * 0.66,
        pitch: 0.46 * flinch - 0.29 * stagger,
        bank: stagger * (0.1 + 0.08 * sin(t * 4.1)),
        look: stagger * 0.27 * sin(t * 3.2),
      });
      if (g.stun > 0) {
        g.obj.halo.visible = true;
        g.obj.halo.rotation.y = t * 3.9;
      } else g.obj.halo.visible = false;
      if (g.stun <= 0 && stealth <= 0) {
        if (d < 14 + wanted && clear(g, P)) seen = true;
        if (d < 1.94 && hurt <= 0 && P.y < 0.8 && dash <= 0) {
          hurt = 1.1;
          S.hp = Math.max(0, S.hp - 9 - wanted * 2);
          tone("hit");
          if (!S.hp) {
            arrest();
            return;
          }
        }
      }
    }
    if (wanted) {
      escape = seen ? Math.max(0, escape - dt * 0.42) : escape + dt;
      if (escape >= 3.65 + wanted * 0.34) flee();
    } else if (t > hurt + 7) S.hp = Math.min(cap(), S.hp + dt * 1.6);
  }
  function arrest() {
    action = null;
    resetMotion();
    heat(0, true);
    let fine = Math.min(S.coins, 28);
    S.coins -= fine;
    dismount();
    S.hp = cap();
    S.mana = 100;
    job = null;
    stealth = 0;
    P.x = 0;
    P.z = 34;
    P.turn = cam = 0;
    if (S.stage === 2) {
      S.stage = 1;
      Object.assign(tax, sites.coach, { a: pi, owned: false, fled: null, axle: 0 });
    }
    persist();
    dialog(
      2,
      "Erwischt",
      "Die Nacht im Kerker",
      `Brin hat dich für ${fine} Gold ausgelöst. „Deine Schulden bei mir füllen bald ein zweites Buch.“ Dein letzter Auftragsfortschritt bleibt erhalten.`,
      [["Zurück auf die Straße", close]],
    );
  }
  function walkers(dt) {
    for (let f of crowd) {
      let d = dist(f);
      f.obj.root.visible = d < 64;
      if (d >= 64) continue;
      f.wait -= dt;
      f.scared -= dt;
      if (d < 6 && (wanted || (ride && walk > 6))) f.scared = 2.4;
      if (f.scared > 0) f.sign = (f.axis ? f.z - P.z : f.x - P.x) > 0 ? 1 : -1;
      let s = f.scared > 0 ? 4.7 : f.wait > 0 ? 0 : f.spd,
        v = f.sign * s * dt;
      if (s > 0 && shove(f, f.axis ? 0 : v, f.axis ? v : 0, 0.28) < 0.001) {
        f.sign *= -1;
        f.wait = 0.5;
      }
      f.phase += s * dt * 2.3;
      let a = f.axis ? (f.sign > 0 ? pi : 0) : (f.sign * pi) / 2;
      place(f.obj, f.x, f.z, a);
      f.obj.pose(f.phase, s);
    }
    for (let f of fixed) {
      f.obj.pose(t + 0.9);
      f.obj.root.rotation.y = dist(f.loc) < 6 ? -angle(f.loc, P) : -f.rot;
    }
    brother.root.visible = S.stage === 4;
    voss.root.visible = S.stage === 7;
    vault.visible = S.stage === 6;
    boxOffice.visible = S.stage === 3;
    chestSeal.visible = S.stage === 5 && S.quiet;
    for (let v of cars) {
      if (action?.v === v) continue;
      if (v.fled) {
        const f = v.fled;
        f.age += dt;
        const speed = Math.min(5.5, 1.3 + f.age * 5);
        const d = shove(f, sin(f.a) * speed * dt, -cos(f.a) * speed * dt, 0.28);
        if (d < 0.3 * dt) f.a += pi * 0.53;
        f.phase += d * 2.35;
        v.driver.root.visible = dist(f) < 45;
        v.driver.shadow.visible = true;
        place(v.driver, f.x, f.z, f.a);
        v.driver.pose(f.phase, speed, false, 0, false, {
          alarm: 0.48 * clamp(1 - f.age / 2.5, 0, 1),
          look: 0.75 * sin(f.age * 3),
          clock: t,
        });
        if (f.age > 10 && dist(f) > 28) {
          v.driver.root.visible = false;
          v.fled = null;
        }
      }
      if (v === ride) {
        if (v.driver && !v.fled) v.driver.root.visible = false;
        continue;
      }
      v.obj.root.visible = dist(v) < 78;
      if (v.route && !v.owned) {
        runCart(v, dt);
        continue;
      }
      if (v.driver && !v.fled) {
        v.driver.root.visible = !v.owned && v.obj.root.visible;
        if (v.driver.root.visible)
          seated(v, v.driver, t, 0, {
            look: dist(v) < 5 ? 0.72 * sin(angle(v, P) - v.a) : 0.25 * sin(t * 1.52),
          });
      }
      place(v.obj, v.x, v.z, v.a);
      v.obj.pose(v.phase, 0, { clock: t + v.id, travel: v.travel, axle: v.axle, reins: v.owned ? 0 : 1 });
    }
  }
  let joystick = { x: 0, y: 0 };
  function defend(dt) {
    if (ride || action || (!aimHeld && !key("KeyF"))) {
      focus = null;
      return;
    }
    const available = (g) => g?.active && g.stun <= 0 && dist(g) < 24 && clear(P, g);
    const rank = (g) => Math.abs(wrap(angle(P, g) - cam)) * 6 + dist(g);
    if (!available(focus)) focus = guards.filter(available).sort((a, b) => rank(a) - rank(b))[0] || null;
    if (focus) cam = follow(cam, angle(P, focus), 9, dt);
  }
  function move(dt) {
    const active = team[S.role],
      pal = team[1 - S.role];
    if (action) {
      const act = action,
        v = act.v;
      v.obj.root.visible = true;
      place(v.obj, v.x, v.z, v.a);
      const flinch = act.occupied ? sin(pi * ease(0.08, 0.98, act.elapsed - act.approach)) : 0;
      v.obj.pose(v.phase, 0, {
        clock: t,
        travel: v.travel,
        axle: v.axle,
        startle: flinch,
        reins: act.leaving
          ? 1 - ease(0, 0.29, act.elapsed)
          : Math.max(
              act.occupied ? 1 - ease(0, 0.32, act.elapsed - act.approach) : 0,
              ease(act.duration - 0.37, act.duration, act.elapsed),
            ),
      });
      if (act.step(dt, t, boardBeat)) finishBoarding(act);
    } else {
      const look = key("ArrowRight") - key("ArrowLeft");
      if (look) {
        cam += look * 2.23 * dt;
        lookUntil = t + 1.55;
      }
      pitch = clamp(pitch + (key("ArrowDown") - key("ArrowUp")) * dt, -0.12, 0.87);
      const dead = (v) => (Math.abs(v) < 0.095 ? 0 : v);
      const forward = clamp(key("KeyW") - key("KeyS") + dead(joystick.y), -1, 1);
      const side = clamp(key("KeyD") - key("KeyA") + dead(joystick.x), -1, 1);
      const sprint = key("ShiftLeft") || key("ShiftRight") || Math.hypot(joystick.x, joystick.y) > 0.82;
      defend(dt);
      const strafe = aimHeld || key("KeyF");
      const prev = motion.gait;
      const d = ride
        ? drive(
            P,
            motion,
            dt,
            {
              forward,
              side,
              brake: braking || key("Space") || brakeId !== null,
              dash: dash > 0,
              shoes: S.shoe,
              wagon: ride.wagon,
            },
            collide,
          )
        : run(
            P,
            motion,
            dt,
            {
              forward,
              side,
              sprint,
              cam,
              dash: dash > 0,
              air: P.y > 0,
              role: S.role,
              focus: focus ? angle(P, focus) : strafe ? cam : null,
            },
            shove,
          );
      walk = d / dt;
      if (Math.abs(forward) > 0.1 && walk < 0.1) {
        stuck += dt;
        if (stuck > 1.8) {
          note(ride ? "Mit S zurücksetzen und neu einlenken." : "Wähle eine andere Richtung.", 2);
          stuck = -4;
        }
      } else stuck = 0;
      if (motion.impact > 4.5) {
        feedback = 0.17;
        play(130, 0.18, 0.088, "triangle", 0, 41);
        dust(P, 1.2);
      }
      const beat = ride ? pi * 0.5 : pi;
      if (walk > 0.6 && P.y <= 0 && Math.floor(prev / beat) !== Math.floor(motion.gait / beat)) {
        const rhythm = Math.floor(motion.gait / beat);
        const weight = clamp(walk / 9, 0.28, 1);
        play((ride ? 127 : 84) + (rhythm % 2) * 16, 0.094, 0.055 * weight, "triangle", 0, 42);
        if (ride) {
          play(354 + (rhythm % 3) * 37, 0.072, 0.021, "triangle", 0.014, 123);
          if (ride.wagon) play(88, 0.142, 0.037, "triangle", 0.075, 56);
        }
        if (walk > 6)
          dust(
            local({ x: P.x, z: P.z, a: P.turn }, 0.26 * (rhythm % 2 ? 1 : -1), ride ? 0.72 : 0.16),
            weight * 0.51,
          );
      }
      const wasAir = P.y > 0;
      jump -= 18.8 * dt;
      P.y = Math.max(0, P.y + jump * dt);
      if (!P.y) jump = 0;
      if (wasAir && !P.y) {
        landing = 0.21;
        boardBeat("land", P);
      }
      active.root.visible = true;
      if (ride) {
        Object.assign(ride, {
          x: P.x,
          z: P.z,
          a: P.turn,
          axle: motion.axle,
          phase: motion.gait,
          travel: motion.travel,
        });
        ride.obj.root.visible = true;
        place(ride.obj, P.x, P.z, P.turn);
        ride.obj.pose(motion.gait, walk, { ...motion, clock: t });
        seated(
          ride,
          active,
          t,
          walk,
          { bank: motion.bank * 0.69, pitch: -motion.pitch, look: motion.steering * 0.47 },
          cast,
        );
        if (t > lookUntil && !pauseMouse) cam = follow(cam, P.turn, 3.8 + walk * 0.16, dt);
        if (braking && Math.abs(motion.speed) < 0.35) climbDown();
      } else {
        place(active, P.x, P.z, P.turn);
        active.root.position.y = P.y;
        active.shadow.visible = !P.y;
        active.pose(motion.gait, walk, false, cast, P.y > 0, {
          clock: t,
          duck: 0.6 * sin(pi * clamp(landing / 0.21, 0, 1)),
          pitch: -motion.pitch,
          bank: motion.bank,
          look: clamp(motion.yaw * 0.052, -0.68, 0.68),
          strafe: motion.strafe,
          guarded: strafe || forward < -0.05,
        });
      }
    }
    pal.shadow.visible = true;
    if (!S.stage) {
      place(pal, sites.mara.x, sites.mara.z, pi + 0.22);
      pal.pose(t, 0, false, 0, false, {
        look: dist(sites.mara) < 7 ? clamp(wrap(angle(sites.mara, P) - pi - 0.22), -0.85, 0.85) : 0,
      });
    } else {
      const D = dist(home);
      if (D > 24) Object.assign(home, freeSpot(P, 4, 6));
      const behind = ride?.wagon ? 6.6 : 3.1;
      const covering = !ride && (aimHeld || key("KeyF"));
      const flank = covering ? local({ x: P.x, z: P.z, a: cam }, -3.1, 1) : null;
      const followFlank = flank && !collide(flank.x, flank.z, 0.4);
      const target = followFlank ? flank : P;
      const gap = followFlank ? dist(home, flank) - 0.6 : D - behind;
      const speed = !action && gap > 0 ? seek(home, target, clamp((gap + 0.21) * 3.1, 2.5, 17), dt) : 0;
      place(pal, home.x, home.z, home.rot);
      pal.pose(home.phase, speed, false, 0, false, { clock: t });
    }
  }
  function jumpUp() {
    if (!P.y && !ride && !action) {
      jump = 6.45;
      play(65, 0.13, 0.04, "triangle", 0, 133);
    }
  }
  const lens = { x: P.x, z: P.z, lift: 0, back: 6.99, angle: cam, tilt: 0, kick: 0, zoom: 1, arm: 1 };
  function cameraStep(dt) {
    const focusShot = action?.occupied;
    const aiming = !ride && (aimHeld || key("KeyF")) && !action;
    const speed = clamp(walk / (ride ? 14 : 9), 0, 1);
    let pivot = P,
      heading = cam,
      lift = ride ? 0.76 : 0,
      back = ride?.wagon ? 11.4 : ride ? 8.45 : aiming ? 5.84 : 6.99;
    let tilt = ride?.wagon ? 0.135 : ride ? 0.072 : 0;
    let goalFov = 54 + speed * speed * (ride ? 8 : 4) + (dash > 0 ? 5 : 0) - (aiming ? 5 : 0);
    if (action) {
      const { frame, side, elapsed, duration, origin } = action;
      const arrive = ease(0, Math.min(0.62, duration * 0.43), elapsed);
      const leave = ease(duration - 0.49, duration, elapsed);
      const q = team[S.role].root.position;
      pivot = { x: mix(q.x, origin.x, 0.65 * arrive), z: mix(q.z, origin.z, 0.65 * arrive) };
      if (focusShot) {
        // A three-quarter view on the boarding side, clear of the horse and rear cargo.
        const view = frame.a - side * (0.94 + 0.91 * ease(0.13, 0.84, elapsed - action.approach));
        heading = view + wrap(frame.a - view) * leave;
        back = 5.75 + 1.75 * leave;
        lift = 0.18;
        tilt = 0.12;
        goalFov = 48.5;
      } else {
        heading = cam + wrap(frame.a - cam) * arrive * 0.72;
        back = 6.42;
        lift = 0.34;
        tilt = 0.09;
      }
    } else if (aiming) {
      pivot = local({ x: P.x, z: P.z, a: cam }, 0.79, 0);
    }
    if (reduced.matches && !action) goalFov = aiming ? 49 : 54;
    const lag = action ? 9 : ride ? 8 : 13;
    lens.x = damp(lens.x, pivot.x, lag, dt);
    lens.z = damp(lens.z, pivot.z, lag, dt);
    if (dist(lens, pivot) > 11) {
      lens.x = pivot.x;
      lens.z = pivot.z;
    }
    lens.back = damp(lens.back, back, 6.6, dt);
    lens.lift = damp(lens.lift, lift, 8.4, dt);
    lens.angle = follow(lens.angle, heading, action ? 7.3 : aiming ? 19 : ride ? 9.5 : 23, dt);
    lens.tilt = damp(lens.tilt, tilt, 7.1, dt);
    lens.zoom = damp(lens.zoom, focusShot ? 1 : zoom, 11, dt);
    lens.kick = damp(lens.kick, reduced.matches ? 0 : motion.bank * 0.061, 7.8, dt);
    const yaw = lens.angle;
    const y =
      1.36 +
      lens.lift +
      P.y * 0.55 -
      0.08 * clamp(landing / 0.21, 0, 1) +
      (reduced.matches ? 0 : sin(t * 82) * feedback * 0.18);
    const mag = lens.back * lens.zoom * clamp(1.3 / camera.aspect, 1, 1.39);
    const vertical = focusShot ? 0.255 : Math.atan2(1.72, 6.99) + pitch - 0.091;
    const radius = (mag * cos(vertical)) / 0.971,
      up = (mag * sin(vertical)) / 0.971,
      dx = -sin(yaw),
      dz = cos(yaw);
    let arm = 1;
    for (let r = 0.33; r < radius; r += 0.165)
      if (collide(lens.x + dx * r, lens.z + dz * r, 0.17, y + (up * r) / radius)) {
        arm = Math.max(0.135, (r - 0.31) / radius);
        break;
      }
    lens.arm = Math.min(arm, damp(lens.arm, arm, 6.7, dt));
    const a = lens.arm;
    camera.position.set(lens.x + dx * radius * a, y + up * a + (1 - a) * 0.86, lens.z + dz * radius * a);
    camera.rotation.order = "YXZ";
    camera.rotation.set(-(focusShot ? 0.091 : pitch) - lens.tilt - (1 - a) * 0.33, -yaw, lens.kick);
    camera.fov = damp(camera.fov, goalFov, 6.3, dt);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    team[S.role].root.visible = !!action || a > 0.23;
    sun.position.set(P.x + 42, 60, P.z + 29);
    sun.target.position.set(P.x, 0, P.z - 7);
  }

  const chapters = [
    "Ein leichter Fang",
    "Die rote Kutsche",
    "Die rote Kutsche",
    "Tote zahlen doppelt",
    "Der Preis der Freiheit",
    "Der große Einbruch",
    "Der große Einbruch",
    "Voss’ letztes Angebot",
    "Freies Spiel",
  ];
  const guide = [
    "Sprich mit Mara auf dem Goldmarkt.",
    "Stiehl die rote Zollkutsche mit E.",
    "Bring die Zollkutsche zu Brin am Osthafen.",
    "Öffne die Truhe am Zollamt.",
    "Finde Jori an der alten Wache.",
    "Besorge das Siegel in der Hochstadt.",
    "Öffne den Tresor der Kronfeste.",
    "Stell Voss vor der Kronfeste zur Rede.",
    "Erkunde Kronhafen und nimm Nebenaufträge an.",
  ];
  const points = () => [
    sites.mara,
    tax,
    ride === tax ? sites.brin : tax,
    sites.office,
    sites.prison,
    sites.seal,
    sites.vault,
    sites.vault,
    null,
  ];
  function objective() {
    if (S.stage === 2 && ride !== tax) return "Hol die Zollkutsche zurück.";
    if (S.stage === 5 && !S.quiet) return "Hol Brins Sprungrune am Osthafen.";
    if (S.stage === 7 && wanted) return "Nutze Rauch [3] und geh außer Sicht.";
    return guide[S.stage];
  }
  function storyGoal() {
    return S.stage === 5 && !S.quiet ? sites.brin : S.stage === 7 && wanted ? null : points()[S.stage];
  }
  function advance(n, pay = 0, title = "Auftrag erfüllt") {
    S.stage = n;
    custom = null;
    if (pay) reward(pay, 60, title);
    persist();
  }
  function plot() {
    switch (S.stage) {
      case 0:
        dialog(
          1,
          "Mara · Schmugglerin",
          "Ein leichter Fang",
          "„Kael! Siehst du den roten Wagen beim Zollamt? Heute holt der Kanzler die letzte Münze aus dem Hafen. Wir holen sie zurück. Mein Bruder Jori hat uns den Schlüssel besorgt. Seit gestern ist er verschwunden.“",
          [
            [
              "Den Coup annehmen",
              () => {
                advance(1);
                close();
                if (ride === tax) advance(2);
                note("Mara folgt dir. Mit Q wechselt ihr die Rollen.", 4);
              },
            ],
            ["Später", close],
          ],
        );
        break;
      case 1:
      case 2:
        if (ride !== tax) {
          mount(tax);
          return;
        }
        dismount();
        Object.assign(tax, { x: 86, z: 34, a: pi });
        heat(0, true);
        advance(3, 95, "Die rote Kutsche");
        dialog(
          2,
          "Brin · Hehler",
          "Tote zahlen doppelt",
          "„Keine Münze drin. Nur Steuerbescheide. Hier, der ist an meine Mutter. Sie ist seit neun Jahren tot. Voss kassiert in ihrem Namen eine Rente und fordert die Steuern von mir. Das Originalregister liegt am Zollamt.“",
          [["Die Spur aufnehmen", close]],
        );
        break;
      case 3:
        lock("Das Zollarchiv", 3, () => {
          advance(4, 70, "Die schwarze Liste");
          dialog(
            0,
            "Kael · Im Zollarchiv",
            "Ein Name zu viel",
            "„Jori steht auf der Totenliste. Todeszeitpunkt morgen früh. Und hier ist deine Unterschrift, Mara. Was hast du Voss für meinen Namen versprochen?“",
            [
              [
                "Mara anhören",
                () =>
                  dialog(
                    1,
                    "Mara · Geständnis",
                    "Ein schlechter Handel",
                    "„Seine Freiheit. Ich habe Voss unsere Route verraten. Er versprach, Jori gehen zu lassen. Ich hätte es dir sagen müssen. Komm zur alten Wache und lass mich das wiedergutmachen.“",
                    [
                      [
                        "Jori suchen",
                        () => {
                          close();
                          heat(2, true);
                        },
                      ],
                    ],
                  ),
              ],
            ],
          );
        });
        break;
      case 4:
        dialog(
          1,
          "Mara · Alte Wache",
          "Der Preis der Freiheit",
          "„Jori lebt! Ich habe die Tür offen gelassen. Wir brauchen das echte Schuldbuch aus der Kronfeste, sonst findet Voss ihn wieder. Mit einem Siegel kommen wir leise rein. Oder wir nehmen Brins Rune und die halbe Wache gleich dazu.“",
          [
            ["Mit gefälschtem Siegel", () => choose(true)],
            ["Mit Brins Sprungrune", () => choose(false)],
          ],
        );
        break;
      case 5:
        if (S.quiet)
          lock("Siegel des Kanzlers", S.mail === 3 ? 2 : 4, () => {
            advance(6, 65, "Das Siegel ist unser");
            close();
          });
        else {
          advance(6, 55, "Die Sprungrune");
          dialog(
            2,
            "Brin · Osthafen",
            "Lieferung mit Knalleffekt",
            "„Eine Sprungrune, wie bestellt. Halt sie an den Tresor, dann springt die Tür auf. Und falls jemand fragt, das hier ist eine Bäckerei.“",
            [["Zur Kronfeste", close]],
          );
        }
        break;
      case 6: {
        let open = () => {
          advance(7, 150, "Das Schuldbuch");
          close();
          heat(Math.max(1, (S.quiet ? 2 : 5) - (S.bells === 4 ? 1 : 0)), true);
          note("Das Buch ist unser! Entkomme und kehre zu Voss zurück.", 4);
        };
        if (S.quiet) lock("Im Tresor der Krone", S.mail === 3 ? 3 : 5, open);
        else
          dialog(
            2,
            "Brins Sprungrune",
            "Das große Ding",
            "Ein Rabe aus Feuer breitet die Flügel aus. Sobald er fliegt, wird ganz Kronhafen auf den Beinen sein.",
            [
              ["Rune entzünden", open],
              ["Noch warten", close],
            ],
          );
        break;
      }
      case 7:
        if (wanted) return note("Schüttle zuerst die Wache ab!");
        dialog(
          3,
          "Kanzler Voss · Die Abrechnung",
          "Voss’ letztes Angebot",
          "„Kein Mensch in dieser Stadt ist schuldenfrei. Verbrennt die Liste und ihr habt eure Ruhe. Verkauft sie mir und ihr seid reich. Oder druckt sie. Dann erfahren alle, wer euch verraten hat.“",
          [
            ["Die Liste veröffentlichen", () => finish(0)],
            ["Den Handel annehmen", () => finish(1)],
            ["Alle Schulden verbrennen", () => finish(2)],
          ],
        );
        break;
    }
  }
  function choose(quiet) {
    S.quiet = quiet;
    advance(5, 80, "Jori ist frei");
    close();
  }
  function finish(i) {
    let title = ["Das Morgenblatt", "Zwei goldene Käfige", "Asche über Kronhafen"][i],
      text = [
        "Bei Sonnenaufgang klebt das Register an jeder Tür. Voss flieht auf einem Fischkutter. Mara setzt ihren eigenen Namen oben auf das erste Blatt. Jori gründet die erste freie Zeitung der Stadt.",
        "Voss zahlt wie versprochen. Noch am Abend klopft er mit dem nächsten Auftrag an. Mara dreht den Schlüssel zweimal um. Diesmal bleibt der Kanzler draußen.",
        "Die Schuldzettel fliegen wie schwarzer Schnee über den Kai. Brin öffnet das erste Fass auf Kosten der Krone. Von Voss bleibt nur eine leere Unterschrift.",
      ][i];
    S.ending = title;
    S.good += i !== 1 ? 4 : 0;
    S.bad += i === 1 ? 4 : 0;
    advance(8, [290, 600, 350][i], title);
    dialog(
      i === 1 ? 3 : 1,
      "Epilog · Die Gilde der Raben",
      title,
      text +
        (S.mail === 3 ? " Die Postreiter tragen eure Geschichte bis über die Berge." : "") +
        (S.horseQuest === 2 ? " Die Königin führt den Festzug an." : ""),
      [["Frei weiterspielen", close]],
    );
  }
  function lock(title, len, done) {
    let glyphs = ["☾", "✦", "♜", "☀"],
      sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4)),
      j = 0;
    function draw(bad = false) {
      let code = sequence
        .map(
          (n, k) =>
            `<span style="color:${k < j ? "#78d39e" : k === j ? "#ffcd58" : "#c6c1bc"}">${glyphs[n]}</span>`,
        )
        .join("　");
      show(
        "lock",
        `<h4>Runenschloss</h4><h2>${title}</h2><p>Berühre die Runen von links nach rechts.</p><p style="font:30px Georgia">${code}</p><div class="row">${glyphs.map((s, k) => `<button style="flex:1;font:26px Georgia" id="r${k}">${s}</button>`).join("")}</div><p class="small">${bad ? "Falsche Rune. Versuch es noch einmal." : "Tasten 1 bis 4 oder anklicken"}</p>`,
      );
      glyphs.forEach(
        (s, k) =>
          ($("r" + k).onclick = () => {
            if (k !== sequence[j]) {
              tone("hit");
              j = 0;
              draw(true);
              return;
            }
            tone("click");
            j++;
            if (j === len) done();
            else draw();
          }),
      );
    }
    draw();
  }
  const checkpoints = [
    pos(-42, 0),
    pos(0, 0),
    pos(42, 0),
    pos(42, 42),
    pos(42, 84),
    pos(0, 84),
    pos(-42, 84),
    pos(-42, 42),
  ];
  function race() {
    dialog(
      8,
      "Fenn · Rennmeister",
      "Das Brückenrennen",
      `Acht Tore. 64 Sekunden. Durch die Altstadt, über den Kanal und zurück. Du bekommst ein Rennpferd. Die Uhr startet, sobald du im Sattel sitzt. ${S.best ? "Dein Rekord liegt bei " + S.best + " s." : ""}`,
      [
        [
          "Rennen starten",
          () => {
            if (ride) dismount();
            Object.assign(spare, { x: -42, z: 39, a: 0, owned: true });
            mount(spare);
            job = { i: 0, left: 64 };
            custom = null;
            close();
            note("Los! Durchquere die goldenen Tore.");
          },
        ],
        ["Später", close],
      ],
    );
  }
  function side(id) {
    if (id === "race") return race();
    if (id === "post") {
      if (!S.mail)
        dialog(
          10,
          "Lene · Postmeisterin",
          "Der letzte Liebesbrief",
          "„Herr Wirt und Frau Hauptmann schreiben sich seit Jahren. Beide lassen mich jeden Brief als unzustellbar zurückbringen. Heute stellen wir beide zu. Erst zur Schenke, dann zur Wache.“",
          [
            [
              "Beide Briefe mitnehmen",
              () => {
                S.mail = 1;
                custom = null;
                close();
                persist();
              },
            ],
            ["Später", close],
          ],
        );
      else if (S.mail < 3) {
        S.mail++;
        custom = null;
        if (S.mail === 3) {
          S.good++;
          reward(85, 55, "Zwei Verliebte");
          dialog(
            10,
            "Frau Hauptmann",
            "Zwei Verliebte",
            "„Er kann gar nicht schreiben. All die schönen Verse hat Lene gedichtet! Nimm diesen Abdruck meines Siegels. Er vereinfacht die geheimen Schlösser der Krone.“",
            [["Siegelabdruck nehmen", close]],
          );
        } else {
          note("Bring den zweiten Brief zur alten Wache.");
          persist();
        }
      }
    }
    if (id === "stable") {
      if (!S.horseQuest)
        dialog(
          8,
          "Ulf · Stallmeister",
          "Ihre Majestät ist fort",
          "„Die Königin ist durchgebrannt! Die weiße Stute, versteht sich. Sie frisst im Nebelwald königliche Orchideen. Bring sie zurück und du bekommst Rost, mein bestes Pferd.“",
          [
            [
              "Die Königin suchen",
              () => {
                S.horseQuest = 1;
                custom = null;
                close();
                persist();
              },
            ],
            ["Später", close],
          ],
        );
      else if (ride === queen) {
        dismount();
        Object.assign(queen, { x: -44, z: 87, a: 1.9 });
        S.horseQuest = 2;
        S.horse = true;
        S.good++;
        custom = null;
        reward(65, 60, "Rost gehört dir! Ruf ihn mit R");
      } else mount(queen);
    }
    if (id === "ghost") {
      if (!S.bells)
        dialog(
          11,
          "Die Frau vom Kai",
          "Drei stumme Glocken",
          "„Ich starb, als man am Kai das letzte Mal die Glocken hörte. Weck sie wieder. Auf der Ostbrücke, am Gildenplatz und bei der Druckerei. Dann überhören die Wachen den nächsten großen Knall.“",
          [
            [
              "Die Glocken wecken",
              () => {
                S.bells = 1;
                custom = null;
                close();
                persist();
              },
            ],
            ["Später", close],
          ],
        );
      else {
        S.bells++;
        tone("bell");
        custom = null;
        burst(P, 0x70eaff, 2);
        if (S.bells === 4) {
          S.good++;
          reward(90, 60, "Der Hafen singt");
          note("Die Glocken läuten! Ein Fahndungsstern weniger beim Coup.", 5);
        } else note("Die Glocke antwortet  ·  " + (S.bells - 1) + " / 3");
        persist();
      }
    }
  }
  function errands() {
    let a = [];
    if (S.horseQuest === 1)
      a.push([
        "stable",
        ride === queen ? sites.stable : queen,
        ride === queen ? "Zurück zum Stall" : "Finde die weiße Stute",
      ]);
    if (S.mail === 1 || S.mail === 2)
      a.push([
        "post",
        S.mail === 1 ? sites.inn : sites.prison,
        S.mail === 1 ? "Brief zur Schenke" : "Brief zur Wache",
      ]);
    if (S.bells > 0 && S.bells < 4)
      a.push([
        "ghost",
        [null, sites.bridge, sites.tower, sites.press][S.bells],
        "Glocke " + S.bells + " von 3",
      ]);
    if (contract()) a.push(["cargo", contract().dest, contract().title]);
    if (!S.mail) a.push(["post", sites.post, "Der letzte Liebesbrief"]);
    if (!S.horseQuest) a.push(["stable", sites.stable, "Ihre Majestät ist fort"]);
    if (!S.bells) a.push(["ghost", sites.ghost, "Drei stumme Glocken"]);
    a.push(
      ["race", sites.race, "Brückenrennen"],
      ["inn", sites.inn, "Schenke & Würfel"],
      ["fence", sites.fence, "Hehler am Kai"],
    );
    return a;
  }
  function inn() {
    function dice() {
      if (S.coins < 5) return;
      let a = 1 + Math.floor(Math.random() * 6),
        b = 1 + Math.floor(Math.random() * 6),
        k = 5 * Math.sign(a - b);
      S.coins += k;
      tone(k > 0 ? "win" : "click");
      persist();
      dialog(
        12,
        "Zum schiefen Fass",
        "Würfelduell",
        `Du würfelst ${a}, der Wirt ${b}. ${k > 0 ? "Du gewinnst 5 Gold." : k < 0 ? "Der Wirt gewinnt 5 Gold." : "Gleichstand."} Dein Beutel enthält ${S.coins} Gold.`,
        [...(S.coins >= 5 ? [["Noch einmal", dice]] : []), ["Genug gewürfelt", close]],
      );
    }
    dialog(
      12,
      "Zum schiefen Fass",
      "Ein Platz am Feuer",
      `„Hier schläft sogar die Wache gut.“ Dein Beutel enthält ${S.coins} Gold. ${S.tavern ? "An der Schenke verdienst du alle 60 Sekunden 12 Gold." : "Als Teilhaber erhältst du jede Minute 12 Gold."}`,
      [
        [
          "Bis zum Morgen ruhen",
          () => {
            S.clock = 8;
            S.hp = cap();
            S.mana = 100;
            heat(0, true);
            close();
            persist();
          },
        ],
        ...(S.coins >= 5 ? [["Würfeln · Einsatz 5 Gold", dice]] : []),
        ...(!S.tavern && S.coins >= 200
          ? [
              [
                "Anteil kaufen · 200 Gold",
                () => {
                  S.tavern = true;
                  S.coins -= 200;
                  close();
                  persist();
                },
              ],
            ]
          : []),
        ["Zurück", close],
      ],
    );
  }
  function sell() {
    if (!ride || ride === queen || (ride === own && S.horse) || (ride === tax && S.stage <= 2))
      return note("Bring dem Hehler ein gestohlenes Handelspferd oder eine freie Kutsche.", 4);
    let v = ride;
    dismount();
    if (v.route) {
      v.leg = 1;
      v.x = v.route[0][0];
      v.z = v.route[0][1];
      v.owned = false;
    } else Object.assign(v, freeSpot(sites.office, 5, 28), { owned: false });
    v.fled = null;
    v.axle = 0;
    if (v.id === S.contract) {
      S.contract = null;
      S.deliveries++;
      custom = null;
      reward(180, 45, "Heiße Lieferung");
      return;
    }
    reward(v.wagon ? 95 : 45, 18, "Beim Hehler verkauft");
  }
  function recover() {
    thief = null;
    streetThief.root.visible = false;
    S.good++;
    reward(42, 27, "Die Geldbörse ist zurück");
    eventAt = t + 84;
  }
  function events(dt) {
    if (job && !(action?.v === spare && !action.leaving)) {
      job.left -= dt;
      if (dist(checkpoints[job.i]) < 5.64) {
        job.i++;
        tone("click");
        if (job.i === checkpoints.length) {
          let secs = +(64 - job.left).toFixed(1);
          S.best = S.best ? Math.min(secs, S.best) : secs;
          job = null;
          S.good++;
          reward(90, 55, "Ziel in " + secs + " s");
          return;
        }
      }
      if (job.left <= 0) {
        job = null;
        note("Zeit abgelaufen. Fenn wartet am Start.");
      }
    }
    if (t > eventAt && !thief && !wanted && !job && started) {
      let v = freeSpot(P, 7, 13);
      thief = { x: v.x, z: v.z, phase: 0, rot: 0 };
      thiefTime = t + 24;
      streetThief.root.visible = true;
      note("Haltet den Dieb!  ·  Fang ihn mit E oder Magie [1].", 4);
    }
    if (thief) {
      let a = angle(P, thief);
      if (shove(thief, sin(a) * dt * 3.4, -cos(a) * dt * 3.4, 0.29) < 0.005) a += pi / 2;
      place(streetThief, thief.x, thief.z, a);
      streetThief.pose(t * 8, 3.8);
      if (t > thiefTime || wanted || job) {
        thief = null;
        streetThief.root.visible = false;
        eventAt = t + 75;
      }
    }
    if (S.tavern) {
      S.income += dt;
      if (S.income >= 60) {
        S.income -= 60;
        S.coins += 12;
        note("Deine Schenke zahlt 12 Gold.");
        tone("win");
      }
    }
  }
  function list() {
    if (action || braking) return [];
    let a = [];
    function add(q, str, cb, r = 3.45) {
      if (q && dist(q) < r) a.push({ str, cb });
    }
    if (!job)
      add(
        storyGoal(),
        [
          "Mit Mara sprechen",
          "Zollkutsche stehlen",
          ride === tax ? "Kutsche abliefern" : "Kutsche übernehmen",
          "Zollarchiv öffnen",
          "Jori befreien",
          "Vorbereitung abschließen",
          "Tresor öffnen",
          "Voss konfrontieren",
        ][S.stage],
        plot,
        ride === tax ? 5.5 : 3.74,
      );
    if (thief) add(thief, "Geldbörse zurückholen", recover, 4);
    if (!job)
      for (let [id, q, title] of errands())
        add(
          q,
          title,
          () =>
            id === "inn"
              ? inn()
              : id === "fence"
                ? fence()
                : id === "cargo"
                  ? ride === contract().v
                    ? sell()
                    : mount(contract().v)
                  : side(id),
          id === "fence" || id === "cargo" || (id === "stable" && ride === queen) ? 5.8 : 3.54,
        );
    for (let l of loot)
      if (l.obj.visible)
        add(
          l,
          "Truhe plündern",
          () => {
            l.obj.visible = false;
            S.coinsFound.push(l.idx);
            reward(20 + l.idx * 3, 24, "Versteckte Truhe");
            burst(P, 0xffcf5a);
          },
          2.8,
        );
    if (!ride)
      for (let v of cars)
        if (v.driver && !v.owned)
          add(
            pos(v.x - sin(v.a) * 2.12, v.z + cos(v.a) * 2.12),
            "Kutscher vom Bock ziehen · " + v.label,
            () => mount(v),
            3.7,
          );
    if (ride) a.push({ str: "Absteigen", cb: climbDown });
    else
      for (let v of cars.slice().sort((x, y) => dist(x) - dist(y)))
        add(v, v.owned || (v === own && S.horse) ? "Aufsteigen" : v.label + " stehlen", () => mount(v), 3.12);
    if (!a.length)
      for (let f of crowd)
        if (dist(f) < 2.57) {
          a.push({
            str: "Ansprechen",
            cb: () =>
              note(
                wanted
                  ? "„Weg hier, die Wache kommt!“"
                  : pick([
                      "„Sie besteuern jetzt den Regen. Das Dach ist zum Glück undicht.“",
                      "„Eine weiße Stute im Nebelwald? Lauter Unsinn!“",
                      "„Der Wirt würfelt immer mit links. Soll Glück bringen.“",
                      "„Brin verkauft Schlösser und drei Gassen weiter die Schlüssel.“",
                      "„Die Gilde der Raben? Kenne ich nur vom Hörensagen.“",
                    ]),
                4,
              ),
          });
          break;
        }
    return a;
  }
  function interact() {
    if (action || braking) return;
    let a = list();
    if (!a.length) {
      note("Geh näher an eine Person, ein Pferd oder eine Truhe heran.", 2);
      return;
    }

    a[0].cb();
  }
  function art(i) {
    return `<i class="art" style="--x:${((i % 4) * 100) / 3}%;--y:${(Math.floor(i / 4) * 100) / 3}%"></i>`;
  }
  function close() {
    panel = "";
    $("veil").hidden = true;
    $("tooltip").style.display = "none";
    $("hud").inert = false;
    if (parked) {
      parked = false;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    persist();
  }
  function show(id, html, options = [], wide = false) {
    panel = id;
    resetInput();
    $("hud").inert = true;
    $("veil").hidden = false;
    $("panel").className = wide ? "wide" : "";
    $("panel").innerHTML =
      `<button class="x" id="exit" aria-label="Schließen" title="Schließen">×</button>${html}<div>${options.map(([txt], i) => `<button class="${i ? "" : "primary"}" id="opt${i}">${txt}</button>`).join("")}</div>`;
    $("exit").onclick = close;
    options.forEach(
      ([, handle], i) =>
        ($("opt" + i).onclick = () => {
          tone("click");
          handle();
        }),
    );
    $("panel").scrollTop = 0;
    $("panel").focus({ preventScroll: true });
  }
  function dialog(i, eyebrow, title, text, opts) {
    show(
      "story",
      `<div class="frame">${art(i)}</div><h4>${eyebrow}</h4><h2>${title}</h2><p>${text}</p>`,
      opts,
    );
  }
  function menu() {
    show(
      "pause",
      `<h4>Die Gilde der Raben</h4><h2>Kronhafen</h2><hr><div class="row"><button id="openMap">Stadtplan · M</button><button id="openBook">Aufträge · J</button><button id="openShop">Handel · B</button><button id="helpMenu">Steuerung · H</button><button id="quality">Grafik · ${["Flüssig", "Hoch", "Ultra"][S.quality]}</button><button id="music">Ton · ${S.volume ? "An" : "Aus"}</button></div><p class="small">${persistent ? "Der Spielstand wird lokal in diesem Browser gespeichert." : "Kein Browserspeicher verfügbar. Fortschritt gilt für diese Sitzung."}</p>`,
      [
        ["Weiterspielen", close],
        ...(job
          ? [
              [
                "Rennen abbrechen",
                () => {
                  job = null;
                  close();
                },
              ],
            ]
          : []),
        [
          "Zum Markt zurückkehren",
          () => {
            action = null;
            resetMotion();
            dismount();
            P.x = 0;
            P.z = 34;
            cam = P.turn = 0;
            pitch = 0.091;
            zoom = 1;
            job = null;
            close();
          },
        ],
        [
          "Neues Spiel",
          () =>
            show(
              "confirm",
              "<h2>Neu beginnen?</h2><p>Dein bisheriger Spielstand in diesem Browser wird ersetzt.</p>",
              [
                ["Spielstand behalten", menu],
                [
                  "Löschen und neu beginnen",
                  () => {
                    persistent = false;
                    try {
                      localStorage.removeItem(saveKey);
                    } catch {}
                    location.reload();
                  },
                ],
              ],
            ),
        ],
      ],
    );
    $("openMap").onclick = openMap;
    $("openShop").onclick = shop;
    $("openBook").onclick = journal;
    $("helpMenu").onclick = help;
    $("music").onclick = () => {
      sound();
      menu();
    };
    $("quality").onclick = () => {
      S.quality = (S.quality + 1) % 3;
      quality();
      menu();
    };
  }
  function quality() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    R.shadowMap.enabled = S.quality > 0;
    R.setPixelRatio(
      Math.min(
        [1, 1.35, 2][S.quality],
        devicePixelRatio,
        [1450, 1900, 2650][S.quality] / Math.max(innerWidth, innerHeight),
      ),
    );
    R.setSize(innerWidth, innerHeight);
    if (panel) R.render(scene, camera);
  }
  window.addEventListener("resize", quality);
  quality();
  function help() {
    show(
      "help",
      `<h4>Kronhafen</h4><h2>Steuerung</h2>
 <div class="record touch"><b>Links ziehen</b> zum Laufen oder Lenken. Weiter ziehen zum Sprinten. Im Bild wischen zum Umsehen. <b>↑</b> springt, im Sattel hältst du <b>■</b> zum Bremsen.</div>
 <div class="record touch"><b>Aktion</b> leuchtet in Reichweite. Tippe auf die Aktion oder direkt auf die Einblendung. <b>◎</b> erfasst eine Wache, <b>Magie</b> zaubert. Das Porträt wechselt die Figur. Karte und Auftrag kannst du direkt oben antippen.</div>
 <div class="record"><b>W A S D</b> bewegen · <b>S</b> rückwärts · <b>Shift</b> sprinten · <b>Leertaste</b> springen</div>
 <div class="record"><b>Rechte Maustaste oder F halten</b> Wache anvisieren. Mit A/D seitlich ausweichen, mit S zurückweichen und dabei mit 1 oder Linksklick zaubern. Eine goldene Markierung zeigt die Zauberreichweite an.</div>
 <div class="record"><b>Im Sattel und auf dem Wagen</b> Mit W beschleunigen, A/D lenken, S bremsen und zurücksetzen. Die Leertaste bremst bis zum Stand.</div>
 <div class="record"><b>Maus ziehen / Pfeile</b> Kamera drehen · <b>Mausrad</b> zoomen · <b>C</b> Blick ausrichten</div>
 <div class="record"><b>E</b> sprechen, stehlen, aufsteigen oder absteigen · <b>R</b> eigenes Pferd rufen oder absteigen · <b>Q</b> Figur wechseln</div>
 <div class="record"><b>1 / Linksklick</b> Zauber · <b>2</b> Spurt · <b>3</b> Rauch · <b>4</b> Trank</div>
 <div class="record"><b>M</b> Stadtplan und Wegpunkt · <b>J</b> Auftragsbuch · <b>B</b> Handel · <b>T</b> Ton · <b>Esc</b> Pause</div>
 <div class="record"><b>Auf der Flucht</b> Geh außer Sicht, bis die Sterne erlöschen. Rauch tarnt dich kurz. Magie betäubt Wachen und Diebe.</div>
 <p class="small">Mit Tab eine Antwort auswählen und mit Enter bestätigen. Ohne Auswahl bestätigt Enter die erste Antwort.</p>`,
      [["Weiterspielen", close]],
    );
  }
  function journal() {
    let sub = errands().filter(([id]) => !["inn", "fence"].includes(id));
    show(
      "journal",
      `<h4>Gilde der Raben · Stufe ${level()}</h4><h2>Auftragsbuch</h2><p>${S.ending || chapters[S.stage]}</p><div class="record"><b>Hauptgeschichte</b><br>${objective()}</div>
 <div class="record"><b>Nebenaufträge</b><br>${sub.map(([id, q, title]) => title + " · " + Math.round(dist(q)) + " m").join("<br>")}</div>
 <div class="record"><b>Erfolge</b><br>${[S.mail === 3 ? "Zwei Verliebte" : null, S.horseQuest === 2 ? "Ihre Majestät ist fort" : null, S.bells === 4 ? "Der Hafen singt" : null, S.best ? "Brückenrennen in " + S.best + " s" : null].filter(Boolean).join(" · ") || "Noch keine abgeschlossenen Nebenaufträge"}</div>
 <p class="small">Ruf · ${rep()} &nbsp; ◆ &nbsp; ${S.coinsFound.length} / ${loot.length} Truhen &nbsp; ◆ &nbsp; ${S.xp} EP<br>${S.deliveries ? S.deliveries + " Lieferungen · " : ""}${S.tavern ? "Anteil an der Schenke · " : ""}${S.horse ? "Eigenes Reitpferd · " : ""}${S.ending || "Geschichte läuft"}</p>`,
      [
        ["Ziel auf der Karte wählen", openMap],
        ["Zurück", close],
      ],
    );
  }
  function shop() {
    let favored = rep() === "Volksheld";
    let items = [
      ["Heiltrank", favored ? 12 : 18, () => S.pots++],
      ...(!S.armor
        ? [
            [
              "Runenpanzer · +40 Leben",
              favored ? 110 : 140,
              () => {
                S.armor = true;
                S.hp += 40;
              },
            ],
          ]
        : []),
      ...(!S.shoe ? [["Flügelhufe · 20 % schneller", 120, () => (S.shoe = true)]] : []),
      ...(!S.horse ? [["Pferd Rost · jederzeit rufbar", 170, () => (S.horse = true)]] : []),
    ];
    show(
      "shop",
      `<div class="frame">${art(10)}</div><h4>${favored ? "Volksheldenrabatt" : "Reisender Händler"}</h4><h2>Beutel & Handel</h2><p>${S.coins} Gold · ${S.pots} Tränke</p><p class="small">${[S.armor ? "Runenpanzer" : "", S.shoe ? "Flügelhufe" : "", S.horse ? "Pferd Rost" : ""].filter(Boolean).join(" · ") || "Für einen guten Start hat Brin immer ein Angebot."}</p>`,
      [
        ...items.map(([name, price, effect]) => [
          name + "   ·   " + price + " Gold",
          () => {
            if (S.coins < price) {
              $("panel").querySelector(".small").textContent = "Dir fehlen " + (price - S.coins) + " Gold.";
              return;
            }
            S.coins -= price;
            effect();
            persist();
            tone("win");
            shop();
          },
        ]),
        ["Zurück", close],
      ],
    );
  }
  function goal() {
    if (job) return { ...checkpoints[job.i], label: "◆", color: "#ffd336", name: "Tor " + (job.i + 1) };
    let g = storyGoal(),
      sub = errands();
    if (!custom && contract() && S.stage === 8) custom = { id: "cargo", name: contract().title };
    if (custom) {
      let dest = custom.id ? sub.find(([id]) => id === custom.id)?.[1] : custom;
      if (dest) return { ...dest, label: "◆", color: "#71fff3", name: custom.name };
      custom = null;
    }
    if (g) return { ...g, label: "!", color: "#ffdc41", name: chapters[S.stage] };
    return null;
  }
  function mapPins() {
    let a = errands().map(([id, q, title], i) => ({
      ...q,
      label: id === "inn" ? "W" : id === "fence" ? "H" : id === "race" ? "R" : "?",
      color: "#7aefe5",
    }));
    if (custom && storyGoal()) a.push({ ...storyGoal(), label: "!", color: "#ffde48" });
    if (thief) a.push({ ...thief, label: "!", color: "#f680a8" });
    for (let v of cars)
      if (v !== ride && dist(v) < 46) a.push({ x: v.x, z: v.z, color: v.wagon ? "#ba4239" : "#fffad3" });
    return a;
  }
  function openMap() {
    let arr = errands(),
      caption = ["Hauptauftrag", ...arr.map(([id, q, title]) => title)];
    show(
      "map",
      `<h4>Stadtplan</h4><h2>Kronhafen</h2><div class="mapgrid"><canvas id="chart" width="936" height="936"></canvas><div id="links"><b>Route festlegen</b>${caption.map((title, i) => `<button id="link${i}">${i ? title : "◆ " + title}</button>`).join("")}<p class="small">Klicke auf die Karte für einen eigenen Wegpunkt. H steht für Hehler, W für Wirt und R für Rennen.</p></div></div>`,
      [],
      true,
    );
    let a = $("chart"),
      target = goal();
    sketch(a, base, P, cam, target ? GPS.path(P, target) : [], target, mapPins(), guards, true);
    caption.forEach(
      (title, i) =>
        ($("link" + i).onclick = () => {
          custom = i ? { id: arr[i - 1][0], name: title } : null;
          close();
          note(i ? title : "Eigener Wegpunkt entfernt", 1.8);
        }),
    );
    a.onclick = (e) => {
      let b = a.getBoundingClientRect(),
        x = ((e.clientX - b.left) / b.width - 0.5) * 208,
        z = ((e.clientY - b.top) / b.height - 0.5) * 208;
      if (collide(x, z, 0.51)) {
        let q = freeSpot({ x, z }, 1, 11);
        x = q.x;
        z = q.z;
      }
      if (collide(x, z, 0.51)) return;
      custom = { x, z, name: "Wegpunkt" };
      close();
    };
  }
  let ac,
    beat = 0,
    nextBeat = 0;
  function audioStart() {
    if (!S.volume) return;
    try {
      if (!ac) ac = new AudioContext();
      if (ac.state === "suspended") ac.resume();
    } catch {}
  }
  function play(freq, dur, volume, type = "sine", delay = 0, to = 0) {
    if (!ac || !S.volume || ac.state !== "running") return;
    let o = ac.createOscillator(),
      gain = ac.createGain(),
      now = ac.currentTime + delay;
    o.type = type;
    o.frequency.value = freq;
    if (to) o.frequency.exponentialRampToValueAtTime(to, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(gain);
    gain.connect(ac.destination);
    o.start(now);
    o.stop(now + dur + 0.02);
  }
  function tone(id) {
    if (id === "step") play(ride ? 115 : 73, 0.118, 0.049, "triangle", 0, 42);
    if (id === "click") play(677, 0.226, 0.059, "sine", 0, 956);
    if (id === "win") [392, 494, 587, 784].forEach((f, i) => play(f, 0.65, 0.065, "triangle", i * 0.079));
    if (id === "hit") play(111, 0.312, 0.11, "sawtooth", 0, 46);
    if (id === "magic") {
      play(103, 0.42, 0.071, "triangle", 0, 847);
      play(690, 0.421, 0.036, "sine", 0.04, 124);
    }
    if (id === "danger") {
      play(155, 0.6, 0.095, "triangle");
      play(116, 0.6, 0.097, "triangle", 0.2);
    }
    if (id === "bell") [440, 660, 885].forEach((f) => play(f, 2.4, 0.05));
  }
  function sound(init = false) {
    if (init !== true) {
      S.volume = S.volume ? 0 : 1;
      if (S.volume) {
        audioStart();
        tone("click");
      } else ac?.suspend();
    }
    $("sound").innerHTML =
      `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="${S.volume ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6"}"/></svg>`;
  }
  function music() {
    if (!ac || !started || !S.volume || t < nextBeat) return;
    let seq = wanted
        ? [0, 3, 7, 0, 10, 7, 2, 7]
        : [
            0, 7, 12, 14, 15, 14, 12, 7, -2, 5, 10, 12, 14, 10, 5, 7, -4, 3, 7, 8, 12, 7, 3, 7, -5, 2, 7, 10,
            7, 5, 2, -2,
          ],
      note = seq[beat % seq.length];
    play(146.83 * 2 ** (note / 12), 1.25, 0.031, "triangle");
    if (beat % 4 === 0) play(73.42 * 2 ** (note / 12), 1.84, 0.032);
    nextBeat = t + (wanted ? 0.208 : 0.395);
    beat++;
  }
  const slots = [
    ["1", 4, "Kettenblitz", "Betäubt bis zu zwei Ziele. Wilde Magie alarmiert die Wache."],
    ["2", 5, "Windschritt", "Ein kurzer Spurt, auch im Sattel."],
    ["3", 6, "Rauchschleier", "Verbirgt dich für einige Sekunden vor der Wache."],
    ["4", 7, "Heiltrank", "Stellt bis zu 66 Leben wieder her."],
    ["R", 8, "Reitpferd", "Rufe Rost oder steige ab."],
    ["M", 9, "Stadtplan", "Aufträge und Wegpunkte"],
    ["B", 10, "Beutel & Handel", "Tränke und Ausrüstung kaufen"],
    ["J", 11, "Auftragsbuch", "Geschichte, Nebenaufträge und Erfolge"],
  ];
  const captions = ["Magie", "Spurt", "Rauch", "Trank", "Pferd", "Karte", "Kauf", "Buch"];
  const runs = [
    () => magic(0),
    () => magic(1),
    () => magic(2),
    () => magic(3),
    callHorse,
    openMap,
    shop,
    journal,
  ];
  $("belt").innerHTML = slots
    .map(
      ([key, i, name], j) =>
        `<button class="slot" id="slot${j}" aria-label="${name}">${art(i)}<b>${key}</b><span>${captions[j]}</span>${j === 3 ? '<small id="pots"></small>' : ""}<em id="cd${j}"></em></button>`,
    )
    .join("");
  slots.forEach(([key, i, name, desc], j) => {
    let b = $("slot" + j);
    b.onclick = () => {
      if (!panel) runs[j]();
    };
    b.onpointerenter = () => {
      if (panel) return;
      $("tooltip").innerHTML =
        "<b>" +
        (j === 0 && S.role ? "Flammenkreis" : name) +
        "</b><br>" +
        (j === 0 && S.role ? "Betäubt alle nahen Ziele." : desc);
      $("tooltip").style.display = "block";
    };
    b.onpointerleave = () => {
      $("tooltip").style.display = "none";
    };
  });
  $("wanted").innerHTML = Array.from(
    { length: 6 },
    () =>
      '<svg viewBox="0 0 24 24"><path d="M12 1L15.2 8.3 23 9.2 17 14.6 18.8 22.4 12 18.4 5.2 22.4 7 14.6 1 9.2 8.8 8.3Z"/></svg>',
  ).join("");
  $("pause").onclick = menu;
  $("quest").onclick = journal;
  $("portrait").onclick = switchRole;
  $("compass").onclick = openMap;
  $("prompt").onclick = interact;
  $("act").onclick = interact;
  let brakeId = null,
    padId = null;
  $("target").onclick = () => {
    if (!ride && !action) aimHeld = !aimHeld;
  };
  $("hop").onclick = jumpUp;
  $("hop").onpointerdown = (e) => {
    if (ride && brakeId === null && e.button === 0) {
      brakeId = e.pointerId;
      e.target.setPointerCapture(e.pointerId);
    }
  };
  $("hop").onpointerup =
    $("hop").onpointercancel =
    $("hop").onlostpointercapture =
      (e) => {
        if (e.pointerId === brakeId) brakeId = null;
      };
  sound(true);
  $("sound").onclick = sound;
  let pauseMouse = null;
  function begin() {
    started = true;
    audioStart();
  }
  window.addEventListener("pointerdown", begin, { capture: true });
  view.onpointerdown = (e) => {
    if (panel || pauseMouse || (e.button !== 0 && e.button !== 2)) return;
    $("touchHelp").hidden = true;
    view.setPointerCapture(e.pointerId);
    if (e.button === 2) aimHeld = true;
    pauseMouse = { x: e.clientX, y: e.clientY, id: e.pointerId, d: 0 };
  };
  view.onpointermove = (e) => {
    let m = pauseMouse;
    if (!m || m.id !== e.pointerId || panel) return;
    let dx = e.clientX - m.x,
      dy = e.clientY - m.y;
    lookUntil = t + 1.6;
    cam += dx * 0.0058;
    pitch = clamp(pitch + dy * 0.004, -0.12, 0.87);
    m.x = e.clientX;
    m.y = e.clientY;
    m.d += Math.abs(dx) + Math.abs(dy);
  };
  view.onpointerup = (e) => {
    if (e.pointerId !== pauseMouse?.id) return;
    if (e.button === 2) aimHeld = false;
    if (!panel && pauseMouse?.d < 5 && e.button === 0 && e.pointerType !== "touch") magic(0);
    pauseMouse = null;
  };
  // Pointer events only report the first mouse button of a chord.
  view.addEventListener("mousedown", (e) => {
    if (e.button === 2) aimHeld = true;
    if (e.button === 0 && aimHeld && !panel) magic(0);
  });
  window.addEventListener("mouseup", (e) => {
    if (e.button === 2) aimHeld = false;
  });
  view.onpointercancel = view.onlostpointercapture = (e) => {
    if (e.pointerId !== pauseMouse?.id) return;
    pauseMouse = null;
    aimHeld = false;
  };
  view.oncontextmenu = (e) => e.preventDefault();
  view.onwheel = (e) => {
    zoom = clamp(zoom + e.deltaY * 0.0011, 0.64, 1.68);
  };
  let stick = $("stick");
  function pad(e) {
    let b = stick.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2,
      y = b.top + b.height / 2 - e.clientY;
    const radius = Math.max(b.width * 0.4, Math.hypot(x, y));
    joystick.x = x / radius;
    joystick.y = y / radius;
    stick.querySelector("i").style.transform =
      "translate(" + joystick.x * 25 + "px," + -joystick.y * 25 + "px)";
  }
  stick.onpointerdown = (e) => {
    if (padId !== null || e.button !== 0) return;
    $("touchHelp").hidden = true;
    padId = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    pad(e);
  };
  stick.onpointermove = (e) => {
    if (e.pointerId === padId) pad(e);
  };
  function stopPad() {
    padId = null;
    joystick.x = joystick.y = 0;
    stick.querySelector("i").style.transform = "";
  }
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      (e) => {
        if (e.pointerId === padId) stopPad();
      };
  function resetInput() {
    Object.keys(keys).forEach((k) => (keys[k] = false));
    pauseMouse = null;
    aimHeld = false;
    brakeId = null;
    stopPad();
  }
  window.onkeydown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let k = e.code;
    $("touchHelp").hidden = true;
    begin();
    if (panel && e.target instanceof HTMLButtonElement && (k === "Enter" || k === "Space")) {
      if (e.repeat) e.preventDefault();
      return;
    }
    if (["Space", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight", "Enter", "Escape"].includes(k))
      e.preventDefault();
    if (e.repeat) return;
    if (panel) {
      if (k === "Escape" || { KeyM: "map", KeyJ: "journal", KeyB: "shop", KeyH: "help" }[k] === panel)
        close();
      else if (k === "Enter" || (k === "KeyE" && panel === "story")) $("opt0")?.click();
      else if (k.startsWith("Digit")) $((panel === "lock" ? "r" : "opt") + (Number(k[5]) - 1))?.click();
      return;
    }
    keys[k] = true;
    let command = {
      KeyE: interact,
      KeyR: callHorse,
      KeyQ: switchRole,
      KeyH: help,
      KeyC: () => {
        cam = P.turn;
        pitch = 0.091;
        zoom = 1;
      },
      KeyM: openMap,
      KeyB: shop,
      KeyJ: journal,
      Escape: menu,
      Space: jumpUp,
      KeyT: sound,
      Digit1: runs[0],
      Digit2: runs[1],
      Digit3: runs[2],
      Digit4: runs[3],
    }[k];
    command?.();
  };
  window.onkeyup = (e) => (keys[e.code] = false);
  window.addEventListener("blur", () => {
    resetInput();
    if (started && !panel) menu();
    persist();
  });
  window.addEventListener("pagehide", persist);
  const gate = group(scene),
    aura = group(scene);
  const spotLights = Array.from({ length: 3 }, () => {
    let light = new T.PointLight(0xff9f33, 0, 8, 2);
    scene.add(light);
    return light;
  });
  const lamps = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (o.isSprite) lamps.push(o.getWorldPosition(new T.Vector3()));
  });
  for (let s of [-1, 1]) {
    let a = group(gate, s * 4.4, 0, 0);
    cyl(a, gold, 0, 2.1, 0, 0.063, 0.133, 4.2, 8, "lit");
    ball(a, 0xffd020, 0, 4.21, 0, 0.24, 0.46, 0.24, 1, "lit");
    glow(a, 0, 3.98, 0, 3.6);
    for (let i = 0; i < 5; i++)
      box(a, i % 2 ? 0x2d2333 : cream, -0.65 * s, 3.87 - i * 0.24, 0, 1.3, 0.24, 0.08);
  }
  let hoop = shape(aura, new T.TorusGeometry(1.05, 0.033, 6, 56), 0xffd341, 0, 0.059, 0, "lit");
  hoop.rotation.x = pi * 0.5;
  for (let j = 0; j < 20; j++)
    ball(
      aura,
      0xffcc34,
      sin((j * tau) / 20) * 1.23,
      0.061,
      cos((j * tau) / 20) * 1.23,
      0.037,
      0.036,
      0.038,
      0,
      "lit",
    );
  bake(gate);
  bake(aura, false);
  const pollen = new T.BufferGeometry(),
    grains = new Float32Array(530 * 3);
  for (let i = 0; i < grains.length; i++) grains[i] = Math.random() * 38 - 19;
  pollen.setAttribute("position", new T.BufferAttribute(grains, 3));
  let fireflies = new T.Points(
    pollen,
    new T.PointsMaterial({
      color: 0xffe98e,
      size: 0.047,
      map: maps.glow,
      transparent: true,
      opacity: 0.93,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(fireflies);
  const poofs = Array.from({ length: 24 }, () => {
    let o = new T.Sprite(
      new T.SpriteMaterial({
        map: maps.glow,
        color: 0xdfbe93,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
    );
    scene.add(o);
    o.visible = false;
    return { o, born: -10 };
  });
  let grain = 0;
  function dust(q, s) {
    for (let i = 0; i < 5; i++) {
      const n = poofs[grain++ % poofs.length];
      n.born = t;
      n.size = s;
      n.o.visible = true;
      n.o.position.set(q.x + sin(grain * 3.1) * s * 0.36, 0.08, q.z + cos(grain * 3.1) * s * 0.36);
      n.dx = sin(grain * 2.39) * s;
      n.dz = cos(grain * 2.39) * s;
    }
  }
  function effects(dt) {
    for (const n of poofs) {
      const o = n.o;
      if (!o.visible) continue;
      const u = (t - n.born) / 0.52;
      if (u > 1) {
        o.visible = false;
        continue;
      }
      o.position.x += n.dx * dt;
      o.position.z += n.dz * dt;
      o.position.y += dt * 0.78 * n.size;
      o.material.opacity = 0.61 * (1 - u) ** 2;
      o.scale.setScalar(n.size * (1 + u * 2.8));
    }
    for (let j = fx.length - 1; j >= 0; j--) {
      let f = fx[j],
        u = (t - f.born) / f.span;
      if (u > 1) {
        scene.remove(f.g);
        f.g.traverse((m) => {
          if (m.isSprite) m.material.dispose();
          else if (!f.update) m.geometry?.dispose();
        });
        fx.splice(j, 1);
        continue;
      }
      f.update?.(u);
      if (f.size) {
        f.g.scale.setScalar(0.32 + u * f.size);
        f.g.position.y = 0.12 + u * 0.36;
        f.g.rotation.y = u;
      }
    }
    let night = clamp((Math.abs(S.clock - 12) - 4.5) / 3, 0, 1);
    let nearest = lamps.slice().sort((a, b) => dist(a) - dist(b));
    spotLights.forEach((v, i) => {
      if (nearest[i]) {
        v.position.copy(nearest[i]);
        v.intensity =
          (1.34 + night * 24) * clamp(1.7 - dist(v.position) / 8, 0, 1) * (0.94 + 0.047 * sin(t * 7 + i));
      }
    });
    breeze.value = t;
    dragon(t);
    weather(t, P, night);
    hemi.intensity = 1.48 - night * 0.43;
    sun.intensity = 2.62 - night * 1.7;
    hemi.color.set(0xe5f2ff).lerp(twilight, night);
    sun.color.set(0xffe7bf).lerp(moon, night);
    scene.fog.color.set(0xffeed9).lerp(mist, night);
    scene.fog.density = 0.0056 + night * 0.0028;
    fireflies.position.set(P.x, 2 + sin(t * 0.28), P.z);
    fireflies.rotation.y = t * 0.048;
    $("effect").style.boxShadow =
      hurt > 0.71
        ? "inset 0 0 88px #e11d24a6"
        : stealth > 0
          ? "inset 0 0 125px #9445e2a8"
          : dash > 0
            ? "inset 0 0 82px #f7a5218a"
            : "none";
  }
  const set = (id, v) => {
    let e = $(id);
    if (e.textContent !== String(v)) e.textContent = v;
  };
  let lastMap = -1,
    active = null;
  const footHelp = $("help").innerHTML;
  let driving = false;
  function hud() {
    if (driving !== !!ride) {
      driving = !!ride;
      $("help").innerHTML = ride
        ? "<div><kbd>W</kbd> Losfahren &nbsp; <kbd>A D</kbd> Lenken</div><div><kbd>S</kbd> Zurück &nbsp; <kbd>Leertaste</kbd> Bremse</div>"
        : footHelp;
      $("hop").textContent = ride ? "■" : "↑";
      $("hop").ariaLabel = ride ? "Bremsen" : "Springen";
      $("target").hidden = !!ride;
    }
    $("hud").classList.toggle("boarding", !!action?.occupied);
    const btn = $("target");
    if (btn.getAttribute("aria-pressed") !== String(aimHeld))
      btn.setAttribute("aria-pressed", String(aimHeld));
    const mark = $("aim");
    if (!focus) mark.hidden = true;
    if (focus) {
      const pos = new T.Vector3(focus.x, 1.64, focus.z).project(camera);
      mark.hidden = focus.stun > 0 || pos.z >= 1 || pos.z <= -1;
      mark.style.left = (pos.x + 1) * 50 + "%";
      mark.style.top = (1 - pos.y) * 50 + "%";
      mark.style.color = dist(focus) < (S.role ? 9 : 17) ? "#ffdb68" : "#fff";
    }
    set("name", S.role ? "Mara" : "Kael");
    set("coins", S.coins.toLocaleString("de-DE"));
    set("level", level());
    $("face").style.setProperty("--x", S.role ? "33.333%" : "0%");
    let first = $("slot0").querySelector(".art");
    first.style.setProperty("--x", S.role ? "33.333%" : "0%");
    first.style.setProperty("--y", S.role ? "100%" : "33.333%");
    set("health", Math.ceil(S.hp) + " / " + cap());
    set("mana", Math.floor(S.mana) + " / 100");
    $("life").style.width = (100 * S.hp) / cap() + "%";
    $("energy").style.width = S.mana + "%";
    set("area", district(P.x, P.z));
    set("pots", S.pots);
    set(
      "time",
      (Math.floor(S.clock) + "").padStart(2, "0") +
        ":" +
        (Math.floor((S.clock % 1) * 60) + "").padStart(2, "0"),
    );
    for (let [i, e] of [...$("wanted").children].entries()) e.classList.toggle("on", i < wanted);
    for (let [i, c] of cd.entries()) {
      let e = $("cd" + i);
      e.style.display = c > 0 ? "grid" : "none";
      if (c > 0) set("cd" + i, Math.ceil(c));
    }
    if (t > noticeUntil) $("notice").style.opacity = 0;
    let target = goal();
    set("type", job ? "Brückenrennen" : S.stage === 8 ? "Kronhafen" : "Hauptauftrag");
    set("task", job ? "Tor " + (job.i + 1) + " / 8   ·   " + Math.ceil(job.left) + " s" : chapters[S.stage]);
    set("objective", job ? "Reite durch die goldenen Tore." : objective());
    set(
      "side",
      wanted
        ? "Fahndung  ·  " +
            (escape > 0
              ? "Flucht " + Math.floor((100 * escape) / (3.65 + wanted * 0.34)) + " %"
              : "Wachen abschütteln")
        : custom
          ? (custom.id === "cargo" && contract() ? contract().title : custom.name) +
            " · " +
            Math.round(dist(target)) +
            " m"
          : thief
            ? "Dieb am Werk  ·  " + Math.ceil(thiefTime - t) + " s"
            : errands().find(
                ([id]) =>
                  (id === "stable" && S.horseQuest === 1) ||
                  (id === "post" && S.mail > 0) ||
                  (id === "ghost" && S.bells > 0),
              )?.[2] || "",
    );
    if (t - lastMap > 0.112) {
      lastMap = t;
      let path = target ? GPS.path(P, target) : [];
      sketch($("map"), base, P, cam, path, target, mapPins(), guards);
      active = list()[0];
      let html = braking ? "Abbremsen …" : active ? "<kbd>E</kbd> " + active.str : "";
      $("act").classList.toggle("ready", !!active && !braking);
      if ($("prompt").innerHTML !== html) $("prompt").innerHTML = html;
    }
    let pin = $("pin");
    pin.hidden = !target || !!action;
    gate.visible = !!job;
    aura.visible = !!target && !action && !job && dist(target) < 38;
    if (target) {
      if (aura.visible) aura.position.set(target.x, 0, target.z);
      let v = new T.Vector3(target.x, job ? 5 : 3.0, target.z).project(camera);
      let off = v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.92 || Math.abs(v.y) > 0.9;
      let x = ((v.x + 1) * innerWidth) / 2,
        y = ((1 - v.y) * innerHeight) / 2;
      if (off) {
        let dir = wrap(angle(P, target) - cam);
        x = innerWidth * (0.5 + 0.409 * sin(dir));
        y = innerHeight * (0.54 - 0.302 * cos(dir));
      }
      pin.style.left = x + "px";
      pin.style.top = y + "px";
      pin.querySelector("b").textContent = off ? "➤" : target.label;
      pin.querySelector("b").style.color = target.color;
      pin.querySelector("b").style.rotate = off ? wrap(angle(P, target) - cam) - pi / 2 + "rad" : "0rad";
      pin.querySelector("small").textContent = Math.round(dist(target)) + " m";
      pin.querySelector("small").hidden = dist(target) < 4;
      if (job) {
        gate.position.set(target.x, 0, target.z);
        gate.rotation.y = -angle(checkpoints[(job.i + 7) % 8], target);
      }
      if (custom && dist(target) < 2.9 && custom.id !== "cargo") custom = null;
    }
  }
  function tick(dt) {
    t += dt;
    feedback = Math.max(0, feedback - dt);
    landing = Math.max(0, landing - dt);
    if (started) {
      S.clock = (S.clock + dt / 36) % 24;
    }
    for (let i = 0; i < 4; i++) cd[i] = Math.max(0, cd[i] - dt);
    dash -= dt;
    cast -= dt;
    stealth -= dt;
    hurt -= dt;
    S.mana = Math.min(100, S.mana + dt * 6.8);
    move(dt);
    walkers(dt);
    danger(dt);
    events(dt);
    effects(dt);
    cameraStep(dt);
    hud();
    music();
    if (started && t > saveAt) {
      persist();
      saveAt = t + 3;
    }
  }
  let parked = false,
    last = performance.now(),
    frames = 0;
  function frame(now) {
    let dt = clamp((now - last) * 0.001, 0.001, 0.079);
    last = now;
    if (panel) {
      parked = true;
      return;
    }
    tick(dt);
    R.render(scene, camera);
    frames++;
    requestAnimationFrame(frame);
  }
  if (DEV)
    window.test = {
      S,
      P,
      sites,
      team,
      cars,
      guards,
      goal,
      plot,
      heat,
      advance,
      move,
      magic,
      nav: GPS,
      collide,
      custom: () => custom,
      job: () => job,
      tele(q) {
        P.x = q.x;
        P.z = q.z;
        resetMotion();
        if (ride) {
          ride.x = q.x;
          ride.z = q.z;
        }
      },
      status: () => ({
        t,
        frames,
        panel,
        wanted,
        ride: ride?.id,
        action: action?.elapsed,
        focus: focus ? guards.indexOf(focus) : -1,
        speed: motion.speed,
        cam,
        walk,
        prompt: list()[0]?.str,
        tri: R.info.render.triangles,
        calls: R.info.render.calls,
      }),
      tick,
      action: () => action,
      motion: () => motion,
      interact,
      mount,
      dismount,
      close,
      persist,
      arrest,
      events,
      shop,
      openMap,
      menu,
      objective,
      errands,
    };
  if (S.wanted) heat(S.wanted, true);
  if (contract()) custom = { id: "cargo", name: contract().title };
  tick(0.016);
  R.render(scene, camera);
  $("load").hidden = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
