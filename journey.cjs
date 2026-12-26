process.chdir(__dirname);
const { chromium } = require("playwright"),
  path = require("path"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-webgl", "--ignore-gpu-blocklist"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } }),
      errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e);
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    let key = (k) => p.keyboard.press(k),
      status = () =>
        p.evaluate(() => [
          test.P.x.toFixed(1),
          test.P.z.toFixed(1),
          test.status().prompt,
          test.S.stage,
          test.status().wanted,
          test.job()?.i,
        ]),
      snap = async (s) => p.screenshot({ path: s + ".jpg", quality: 94 });
    async function walk(k, axis, direction, x, sprint = true) {
      if (sprint) await p.keyboard.down("Shift");
      await p.keyboard.down(k);
      try {
        await p.waitForFunction(([axis, d, x]) => test.P[axis] * d >= x * d, [axis, direction, x], {
          timeout: 22000,
          polling: "raf",
        });
      } catch (e) {
        await snap("stuck");
        console.log("blocked", k, x, await status());
        throw e;
      }
      await p.keyboard.up(k);
      if (sprint) await p.keyboard.up("Shift");
      await p.waitForTimeout(330);
      console.log("passed", k, x, await status());
    }
    const n = (z) => walk("w", "z", -1, z),
      e = (x) => walk("d", "x", 1, x);
    const settled = () =>
      p.waitForFunction(() => test.status().action === undefined, null, { timeout: 7500 });
    // Navigate using only keyboard input, allowing for steering return and braking distance.
    async function travel(x, z, mode) {
      const held = new Set();
      async function keys(want) {
        for (const k of held)
          if (!want.includes(k)) {
            await p.keyboard.up(k);
            held.delete(k);
          }
        for (const k of want)
          if (!held.has(k)) {
            await p.keyboard.down(k);
            held.add(k);
          }
      }
      const deadline = Date.now() + 24000;
      let info;
      do {
        info = await p.evaluate(
          ([x, z, mode]) => {
            const { P } = test,
              m = test.motion(),
              s = test.status(),
              horse = mode === "horse";
            const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
            const ahead = mode === "foot" ? Math.max(x, P.x - 5) : x;
            const angle = wrap(Math.atan2(ahead - P.x, P.z - z) - (mode === "foot" ? s.cam : P.turn));
            const error = wrap(angle - m.yaw / (horse ? 14 : 10) - (m.steering * (horse ? 2.86 : 2.16)) / 13);
            return { angle, error, d: Math.hypot(x - P.x, z - P.z), speed: s.speed };
          },
          [x, z, mode],
        );
        const { angle, error, d, speed } = info;
        if (d < (mode === "foot" ? 1.8 : 1 + (speed * speed) / 58)) {
          await keys(mode === "foot" ? [] : ["Space"]);
          await p.waitForFunction(() => test.status().speed < 0.1, null, { timeout: 2000 });
          await keys([]);
          console.log(mode, x, z, await status());
          return;
        }
        let want = [];
        if (mode === "foot") {
          want.push("Shift");
          if (Math.abs(Math.cos(angle)) > 0.38) want.push(Math.cos(angle) > 0 ? "w" : "s");
          if (Math.abs(Math.sin(angle)) > 0.38) want.push(Math.sin(angle) > 0 ? "d" : "a");
        } else {
          if (Math.abs(angle) < 0.36 || speed > 1) want.push("w");
          if (Math.abs(error) > 0.067) want.push(error > 0 ? "d" : "a");
        }
        await keys(want);
        await p.waitForTimeout(22);
      } while (Date.now() < deadline);
      await snap("stuck");
      console.log("blocked", info, await status());
      assert.fail("Unreachable " + [mode, x, z].join(" "));
    }
    await p.goto("file://" + path.resolve("preview.html"));
    await p.waitForFunction(() => window.test, {}, { timeout: 20000 });
    await n(23.6);
    await key("e");
    await key("Enter");
    await n(2.6);
    await e(38.2);
    await key("e");
    await settled();
    assert((await status())[3] === 2);
    await key("3");
    await travel(42, 42, "coach");
    await travel(82, 41, "coach");
    await key("e");
    console.log("delivered", await status());
    assert.equal((await status())[3], 3);
    await key("Enter");
    await travel(-39, 41, "foot");
    await key("e");
    // A passing thief can take priority over the race while the player is on foot.
    if (await p.evaluate(() => !test.status().panel && test.status().prompt === "Brückenrennen"))
      await key("e");
    assert.equal(await p.textContent("#opt0"), "Rennen starten");
    await key("Enter");
    await settled();
    assert.equal(await p.evaluate(() => test.job()?.i), 0);
    console.log("race", await status());
    for (const [x, z] of [
      [-42, 0],
      [42, 0],
      [42, 84],
      [-42, 84],
      [-42, 42],
    ])
      await travel(x, z, "horse");
    console.log("time", await p.evaluate(() => test.S.best));
    assert(await p.evaluate(() => test.S.best > 5));
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
})();
