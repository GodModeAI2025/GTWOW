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
    let p = await b.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [],
      requests = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e);
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
      if (m.type() !== "warning" || m.text().includes("ERROR")) console.log(m.text().slice(0, 320));
    });
    p.on("request", (req) => {
      if (req.url().startsWith("http")) requests.push(req.url());
    });
    let go = async () => {
      await p.goto("file://" + path.resolve("preview.html"));
      await p.waitForFunction(() => window.test, {}, { timeout: 20000 });
    };
    const settled = () =>
      p.waitForFunction(() => test.status().action === undefined, null, { timeout: 7500 });
    let press = async (k) => {
        await p.keyboard.press(k);
        if (k === "e" || k === "r") await settled();
      },
      status = () => p.evaluate(() => test.status()),
      state = () => p.evaluate(() => test.S),
      snap = async (s) => p.screenshot({ path: s + ".jpg", quality: 90 }),
      click = (s) => p.locator(s).click({ timeout: 2600 }),
      opt = async (i = 0) => click("#opt" + i);
    let tele = async (name) =>
      p.evaluate((name) => {
        let q = typeof name === "object" ? name : name === "goal" ? test.goal() : test.sites[name];
        test.tele(q);
      }, name);
    let goal = async () => {
      await tele("goal");
      await press("e");
    };
    let solve = async () => {
      let idx = await p.evaluate(() =>
        [...document.querySelectorAll("#panel p span")].map((e) =>
          ["☾", "✦", "♜", "☀"].indexOf(e.textContent),
        ),
      );
      assert(idx.length > 0);
      for (let n of idx) await press(String(n + 1));
    };
    await go();
    let a = await status();
    await p.waitForTimeout(1250);
    let r = await status();
    console.log(a, r, "fps", (r.frames - a.frames) / 1.25);
    console.log(
      "blocked",
      await p.evaluate(() => {
        let { sites, cars, collide, nav, P } = test;
        return Object.entries({ ...sites, ...cars }).map(([name, q]) => [
          name,
          collide(q.x, q.z, 0.68),
          nav.path(P, q).length,
        ]);
      }),
    );
    await snap("start");
    await press("m");
    await snap("map");
    await press("m");
    await p.keyboard.down("w");
    await p.waitForFunction(() => test.P.z < 24, {}, { timeout: 8000 });
    await p.keyboard.up("w");
    console.log("walked", await status());
    await press("e");
    await snap("story");
    await opt();
    assert.equal((await state()).stage, 1);
    await press("q");
    assert.equal((await state()).role, 1);
    await press("q");
    await goal();
    console.log("tax", await status());
    assert.equal((await state()).stage, 2);
    await p.keyboard.down("w");
    await p.waitForTimeout(440);
    await p.keyboard.up("w");
    await snap("drive");
    await press("3");
    await p.waitForTimeout(100);
    await goal();
    await opt();
    assert.equal((await state()).stage, 3);
    await goal();
    await snap("lock");
    await solve();
    await opt();
    await opt();
    console.log("lock", await status());
    assert.equal((await state()).stage, 4);
    await p.reload();
    await p.waitForFunction(() => window.test);
    assert.equal((await state()).stage, 4);
    console.log("reload", await status());
    for (let i = 0; i < 3; i++) {
      if (i > 0)
        await p.evaluate(() => {
          test.advance(4);
          test.heat(0, true);
          for (let n = 0; n < 100; n++) test.tick(0.07);
          test.S.role = 1;
        });
      await goal();
      await opt(i % 2);
      await goal();
      if (i % 2 === 0) await solve();
      else await opt();
      assert.equal((await state()).stage, 6);
      await goal();
      if (i % 2 === 0) await solve();
      else await opt();
      console.log("before escape", await status());
      assert.equal((await state()).stage, 7);
      await p.evaluate(() => {
        test.magic(2);
        for (let j = 0; j < 90; j++) test.tick(0.07);
      });
      assert.equal((await status()).wanted, 0);
      await goal();
      await opt(i);
      await snap("end" + i);
      await opt();
      console.log("ending", (await state()).ending);
      assert.equal((await state()).stage, 8);
    }
    await tele("post");
    await press("e");
    await opt();
    await tele("inn");
    await press("e");
    await tele("prison");
    await press("e");
    await opt();
    assert.equal((await state()).mail, 3);
    await tele("stable");
    await press("e");
    await opt();
    await tele("wood");
    await press("e");
    await tele("stable");
    await press("e");
    assert((await state()).horse);
    await tele("ghost");
    await press("e");
    await opt();
    for (let x of ["bridge", "tower", "press"]) {
      await tele(x);
      await press("e");
    }
    assert.equal((await state()).bells, 4);
    await tele("race");
    await press("e");
    await opt();
    await settled();
    await snap("race");
    for (let i = 0; i < 8; i++) {
      await tele("goal");
      await p.waitForTimeout(100);
    }
    assert((await state()).best);
    await press("r");
    await press("b");
    await opt(1);
    await press("b");
    assert((await state()).armor);
    await press("r");
    assert.equal((await status()).ride, 0);
    await p.evaluate(() => test.arrest());
    await opt();
    console.log("arrest", await status());
    await tele("fence");
    await press("e");
    await opt();
    assert.notEqual((await state()).contract, null);
    await p.reload();
    await p.waitForFunction(() => window.test);
    let cId = (await state()).contract;
    assert(cId >= 13);
    await goal();
    assert.equal((await status()).ride, cId);
    await tele("fence");
    await press("e");
    assert.equal((await state()).contract, null);
    assert.equal((await state()).deliveries, 1);
    console.log("cargo completed", cId);
    await p.evaluate(() => {
      test.heat(0, true);
      test.S.clock = 22;
      test.tele({ x: 0, z: 34 });
    });
    await p.waitForTimeout(330);
    await snap("night");
    await press("Escape");
    await snap("pause");
    await press("Escape");
    console.log("ok, gold", (await state()).coins);
    console.log("errors", errors, requests);
    assert.equal(errors.length + requests.length, 0);
  } finally {
    await b.close();
  }
})();
