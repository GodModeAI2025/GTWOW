process.chdir(__dirname);
const { chromium } = require("playwright");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-webgl", "--ignore-gpu-blocklist"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    // Step the actual simulation at a fixed rate while using real browser input.
    await p.addInitScript(() => {
      window.requestAnimationFrame = (callback) => {
        window.renderNext = callback;
      };
    });
    await p.goto("file://" + path.resolve("preview.html"));
    await p.waitForFunction(() => window.test && window.renderNext, null, { polling: 50 });
    const step = (frames) =>
      p.evaluate((frames) => {
        for (let i = 0; i < frames; i++) test.tick(1 / 60);
        const { P, S, cars, guards } = test;
        const v = cars[17],
          driver = v.driver.root;
        return {
          ...test.status(),
          ...P,
          ...test.motion(),
          bad: S.bad,
          stun: guards[0].stun,
          visible: driver.visible,
          owned: v.owned,
          driverY: driver.position.y,
          offset: Math.hypot(driver.position.x - v.x, driver.position.z - v.z),
          facing: Math.cos(P.turn - Math.atan2(guards[0].x - P.x, P.z - guards[0].z)),
          heroY: test.team[S.role].root.position.y,
          fleeing: v.fled?.age,
        };
      }, frames);
    const down = (k) => p.keyboard.down(k),
      up = (k) => p.keyboard.up(k),
      press = (k) => p.keyboard.press(k);
    await step(8);
    await down("s");
    const start = await step(2);
    assert(start.speed > 0 && start.speed < 3);
    const back = await step(34);
    assert(back.z > 36 && Math.abs(back.turn) < 0.01 && back.gait < 0);
    await up("s");
    const rest = await step(18);
    assert(rest.z > back.z && rest.speed < 0.01);
    await p.evaluate(() => {
      test.heat(1, true);
      Object.assign(test.guards[0], { x: 3, z: 27 });
      Object.assign(test.guards[1], { x: 39, z: 0 });
    });
    await p.mouse.move(640, 350);
    await p.mouse.down({ button: "right" });
    await down("s");
    const focus = await step(28);
    assert.equal(focus.focus, 0);
    assert(focus.facing > 0.98 && focus.z > rest.z + 1);
    await p.mouse.down({ button: "left" });
    await p.mouse.up({ button: "left" });
    const stun = await step(2);
    assert(stun.stun > 5 && stun.z > focus.z);
    await p.mouse.up({ button: "right" });
    await up("s");
    await step(45);
    await p.evaluate(() => (test.guards[0].stun = 0));
    await down("f");
    await down("d");
    const flank = await step(26);
    assert(flank.x > stun.x + 1 && flank.facing > 0.97 && flank.focus === 0);
    await press("1");
    assert((await step(2)).stun > 5);
    await up("d");
    await up("f");
    console.log("Backpedal, strafe and guard focus passed for mouse and keyboard");
    await p.evaluate(() => {
      test.heat(0, true);
      test.tele({ x: 1.55, z: 12.3 });
    });
    const before = await step(2);
    assert(before.visible && !before.owned);
    assert.match(before.prompt, /Marktkutsche/);
    await press("e");
    await press("e");
    const approach = await p.evaluate(() => test.action().approach);
    const pull = await step(Math.round((approach + 0.49) * 60));
    assert(
      pull.visible &&
        pull.driverY > 0 &&
        pull.heroY > 0 &&
        !pull.owned &&
        pull.ride == null &&
        pull.wanted === 0,
    );
    const fall = await step(31);
    assert(fall.offset > pull.offset + 0.65 && fall.driverY < 0.02 && fall.visible);
    const seat = await step(64);
    assert(seat.owned && seat.fleeing > 0 && seat.heroY > 0.5 && seat.ride === 17 && seat.wanted === 1);
    await p.evaluate(() => test.heat(0, true));
    await down("w");
    const first = await step(12);
    assert(first.speed > 0 && first.speed < 4);
    const fast = await step(55);
    assert(fast.speed > 9 && fast.z > seat.z + 4);
    await down("d");
    const turn = await step(13);
    assert(turn.yaw > 0 && turn.axle > 0.01 && turn.bank < 0 && turn.steering < 1);
    await up("d");
    await up("w");
    const coast = await step(7);
    assert(coast.speed > 0 && coast.speed < turn.speed && coast.turn > turn.turn);
    await down("s");
    const brake = await step(12);
    assert(brake.speed > 0 && brake.speed < coast.speed);
    const reverse = await step(58);
    assert(reverse.speed < 0);
    await up("s");
    await down("Space");
    assert.equal((await step(17)).speed, 0);
    await up("Space");
    await down("w");
    await step(23);
    await press("r");
    await up("w");
    assert.equal((await step(2)).ride, 17);
    const foot = await step(75);
    assert(foot.ride == null && foot.action == null && foot.heroY === 0);
    await press("e");
    assert.equal(await p.evaluate(() => test.action()?.occupied), false);
    const again = await step(105);
    assert.equal(again.ride, 17);
    assert.equal(again.bad, seat.bad);
    assert.equal(again.wanted, 0);
    await p.reload();
    await p.waitForFunction(() => window.test, null, { polling: 50 });
    const loaded = await step(2);
    assert(loaded.owned && loaded.ride === 17 && !loaded.visible);
    await p.keyboard.press("Escape");
    await p.focus("#helpMenu");
    await p.keyboard.press("Enter");
    assert.equal((await step(0)).panel, "help");
    await p.keyboard.press("Escape");
    assert.equal((await step(0)).panel, "");
    assert.equal(await p.locator("#hud").evaluate((el) => el.inert), false);
    const phone = await b.newPage({
      viewport: { width: 568, height: 320 },
      isMobile: true,
      hasTouch: true,
    });
    await phone.goto("file://" + path.resolve("preview.html"));
    await phone.waitForFunction(() => window.test);
    const touch = await phone.context().newCDPSession(phone);
    const pad = await phone.locator("#stick").boundingBox();
    const walk = { id: 1, x: pad.x + pad.width / 2, y: pad.y + 14 };
    const drag = { id: 2, x: 415, y: 173 };
    const send = (type, ...touchPoints) => touch.send("Input.dispatchTouchEvent", { type, touchPoints });
    const cam = await phone.evaluate(() => test.status().cam);
    await send("touchStart", walk);
    await send("touchStart", walk, drag);
    await send("touchMove", walk, { ...drag, x: 331 });
    assert(Math.abs((await phone.evaluate(() => test.status().cam)) - cam) > 0.1);
    await send("touchCancel");
    assert.equal(await phone.locator("#stick i").evaluate((el) => el.style.transform), "");
    assert.deepEqual(
      await phone.locator("#hud button:visible").evaluateAll((buttons) =>
        buttons
          .filter((el) => {
            const { width, height } = el.getBoundingClientRect();
            return width < 44 || height < 44;
          })
          .map((el) => el.id),
      ),
      [],
    );
    await touch.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 20 } });
    await phone.setViewportSize({ width: 734, height: 283 });
    const bounds = await phone.evaluate(() => {
      const box = (id) => document.getElementById(id).getBoundingClientRect();
      return [
        box("quest").bottom <= box("stick").top,
        box("compass").bottom <= box("pause").top,
        box("slot0").bottom <= innerHeight - 20,
      ];
    });
    assert.deepEqual(bounds, [true, true, true], "Quest, Kompass und Tasten müssen frei bleiben");
    await phone.close();
    assert.deepEqual(errors, []);
    console.log("Takeover, gait, steering, axle, brakes, reverse, dismount, remount and reload passed");
  } finally {
    await b.close();
  }
})();
