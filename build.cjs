const fs = require("fs"),
  esbuild = require("esbuild");
const data = (f) => fs.readFileSync(f).toString("base64"),
  read = (f) => fs.readFileSync(f, "utf8");
let script = esbuild.buildSync({
  entryPoints: ["src/game.js"],
  bundle: true,
  write: false,
  minify: true,
  define: { DEV: process.argv.includes("--dev") ? "true" : "false" },
}).outputFiles[0].text;
let files = {
  LEAF: "assets/leaf.jpg",
  CAPE: "assets/cape.jpg",
  ATLAS: "assets/atlas.jpg",
  PAVE: "assets/pave.jpg",
  SERIF: "node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2",
  BODY: "node_modules/@fontsource/alegreya-sans/files/alegreya-sans-latin-500-normal.woff2",
  BOLD: "node_modules/@fontsource/alegreya-sans/files/alegreya-sans-latin-700-normal.woff2",
};
let markup = read("src/index.html")
  .replace("/*STYLE*/", () => read("src/hud.css"))
  .replace("/*JS*/", () => script.replaceAll("</script>", "<\\/script>"));
for (let [k, f] of Object.entries(files)) markup = markup.replaceAll("__" + k + "__", data(f));
markup +=
  "\n<!--\n" +
  ["three", "@fontsource/cinzel", "@fontsource/alegreya-sans"]
    .map((s) => read("node_modules/" + s + "/LICENSE"))
    .join("\n")
    .replaceAll("--", "- -") +
  "\n-->";
fs.writeFileSync(process.argv.includes("--dev") ? "preview.html" : "index.html", markup);
