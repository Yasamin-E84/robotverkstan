const fs = require("fs"),
  esbuild = require("esbuild");
const read = (p) => fs.readFileSync(p, "utf8");
let js = esbuild.buildSync({
  entryPoints: ["game.js"],
  bundle: true,
  minify: true,
  write: false,
  legalComments: "none",
  target: "es2020",
}).outputFiles[0].text;
let html = read("page.html")
  .replace("/*CSS*/", () => read("game.css"))
  .replace("<!--SKY-->", () => read("sky.svg"))
  .replace("/*GAME*/", () => js);
let legal =
  read("node_modules/three/LICENSE") + read("node_modules/lucide/LICENSE") + read("node_modules/cannon-es/LICENSE");
for (let [name, weight] of [
  ["fredoka", 700],
  ["nunito", 800],
]) {
  let dir = "node_modules/@fontsource/" + name + "/";
  html = html.replace(
    name + ".woff2",
    "data:font/woff2;base64," +
      fs
        .readFileSync(
          dir + "files/" + name + "-latin-" + weight + "-normal.woff2",
        )
        .toString("base64"),
  );
  legal += "\n" + read(dir + "LICENSE");
}
fs.writeFileSync(
  "../index.html",
  html.replace(
    "<!--CREDITS-->",
    () => "<!--\n" + legal.replaceAll("--", "—") + "\n-->",
  ),
);
