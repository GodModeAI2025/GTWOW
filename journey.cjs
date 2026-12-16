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
    let n = (z) => walk("w", "z", -1, z),
      s = (z) => walk("s", "z", 1, z),
      e = (x) => walk("d", "x", 1, x),
      w = (x) => walk("a", "x", -1, x);
    await p.goto("file://" + path.resolve("preview.html"));
    await p.waitForFunction(() => window.test, {}, { timeout: 20000 });
    await n(23.6);
    await key("e");
    await key("Enter");
    await n(2.6);
    await e(38.2);
    await key("e");
    assert((await status())[3] === 2);
    await key("3");
    await s(38.8);
    await e(80);
    await key("e");
    console.log("delivered", await status());
    assert.equal((await status())[3], 3);
    await key("Enter");
    await w(-38.3);
    await key("e");
    await key("Enter");
    console.log("race", await status());
    await n(2);
    await e(39.8);
    await s(82);
    await w(-40);
    await n(44);
    console.log("time", await p.evaluate(() => test.S.best));
    assert(await p.evaluate(() => test.S.best > 5));
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
})();
