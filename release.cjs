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
    for (let touch of [false, true]) {
      let p = await b.newPage({
          viewport: touch
            ? { width: 844, height: 390 }
            : { width: 1600, height: 1000 },
          hasTouch: touch,
          isMobile: touch,
          offline: true,
        }),
        errors = [],
        network = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e);
      });
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      p.on("request", (req) => {
        if (req.url().startsWith("http")) network.push(req.url());
      });
      await p.goto(
        "file://" + path.resolve(process.argv[2] || "index.html"),
      );
      await p.locator("#load").waitFor({ state: "hidden", timeout: 12000 });
      await p.waitForTimeout(1000);
      assert.equal(await p.evaluate(() => typeof window.test), "undefined");
      assert.equal(await p.locator("#task").innerText(), "Ein leichter Fang");
      if (!touch) {
        await p.screenshot({ path: "Spielszene.jpg", quality: 96 });
        await p.keyboard.down("w");
        await p.waitForFunction(
          () => document.querySelector("#prompt").textContent.includes("Mara"),
          {},
          { timeout: 4200 },
        );
        await p.keyboard.up("w");
        await p.keyboard.press("e");
        await p.locator("#opt0").click();
        await p.keyboard.press("q");
        await p.keyboard.press("m");
        await p.locator("#link0").click();
        await p.reload();
        await p.waitForFunction(
          () => document.querySelector("#name").textContent === "Mara",
          {},
          { timeout: 6500 },
        );
        assert.equal(
          await p.locator("#task").textContent(),
          "Die rote Kutsche",
        );
        await p.keyboard.press("Escape");
        await p.locator("#quality").click();
        await p.locator("#quality").click();
        await p.keyboard.press("Escape");
      } else {
        await p.screenshot({ path: "touch.jpg", quality: 88 });
        await p.locator("#compass").tap();
        await p.locator("#exit").tap();
        await p.locator("#slot6").tap();
        await p.locator("#opt0").tap();
        await p.locator("#exit").tap();
        await p.waitForFunction(
          () => document.querySelector("#coins").textContent === "67",
          {},
          { timeout: 2500 },
        );
        assert.equal(await p.locator("#coins").innerText(), "67");
      }
      console.log("offline release", { touch, errors, network });
      assert.equal(errors.length + network.length, 0);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
