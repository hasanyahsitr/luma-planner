import { build } from "esbuild";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { zipSync } from "fflate";
import { pathToFileURL } from "node:url";
const read = (p) => readFileSync(p, "utf8");
const url = (type, b) => "data:" + type + ";base64," + b.toString("base64");
export async function compile(dev = false) {
  for (const dir of ["dist", "release"]) mkdirSync(dir, { recursive: true });
  const logo = readFileSync("assets/logo.svg");
  for (const size of [192, 512]) {
    const w = Math.round(size * 0.8);
    await sharp({
      create: { width: size, height: size, channels: 4, background: "#211e39" },
    })
      .composite([
        {
          input: await sharp(logo, { density: 900 }).resize(w).png().toBuffer(),
        },
      ])
      .png()
      .toFile("dist/icon-" + size + ".png");
  }
  const images = { logo: url("image/svg+xml", logo) };
  for (const [name, width] of Object.entries({
    winter: 2172,
    day: 1920,
    dusk: 1920,
    themes: 1254,
    habits: 440,
  })) {
    images[name] = url(
      "image/webp",
      await sharp("assets/" + name + ".png")
        .resize(width)
        .webp({ quality: 90 })
        .toBuffer(),
    );
  }
  let css = read("src/style.css") + "\n" + read("src/village.css");
  for (const [key, value] of Object.entries(images))
    css = css.replaceAll("@" + key + "@", value);
  for (const name of ["lora", "plus-jakarta-sans"]) {
    const dir = "node_modules/@fontsource-variable/" + name + "/";
    css =
      read(dir + "index.css")
        .split("/*")
        .filter((chunk) => chunk.startsWith(" " + name + "-latin"))
        .map(
          (chunk) =>
            "/*" +
            chunk.replace(
              /url\((.+?)\)/,
              (_, file) =>
                "url(" + url("font/woff2", readFileSync(dir + file)) + ")",
            ),
        )
        .join("\n") + css;
  }
  let code = (
    await build({
      entryPoints: ["src/app.tsx"],
      bundle: true,
      write: false,
      format: "iife",
      target: "es2022",
      minify: !dev,
      define: { "process.env.NODE_ENV": '"production"' },
    })
  ).outputFiles[0].text;
  let licenses =
    read("LICENSE") +
    "\n\nUnmodified ical.js source (MPL 2.0): https://registry.npmjs.org/ical.js/-/ical.js-2.2.1.tgz\n";
  for (const pkg of [
    "react",
    "react-dom",
    "scheduler",
    "lucide-react",
    "zod",
    "ical.js",
    "@fontsource-variable/plus-jakarta-sans",
    "@fontsource-variable/lora",
  ]) {
    licenses += "\n\n" + pkg + "\n" + read("node_modules/" + pkg + "/LICENSE");
  }
  writeFileSync("dist/LICENSE.txt", licenses);
  writeFileSync("dist/.nojekyll", "");
  const html =
    '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#181827"><title>Luma · Günlük planlayıcı</title><link rel="icon" href="' +
    images.logo +
    '"><style>' +
    css +
    '</style></head><body><div id="root"></div><noscript>Luma için JavaScript gerekli.</noscript><script>' +
    code.replace(/<\/script/gi, "<\\/script") +
    "</script></body></html>\n<!--\n" +
    licenses.replaceAll("--", "—") +
    "\n-->";
  const pwa = dev
    ? html
    : html
        .replace(
          "</head>",
          '<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"></head>',
        )
        .replace(
          "</body>",
          '<script>if(location.protocol!=="file:" && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(console.warn)</script></body>',
        );
  copyFileSync("public/manifest.webmanifest", "dist/manifest.webmanifest");
  const hash = createHash("sha256")
    .update(pwa)
    .update(read("public/manifest.webmanifest"))
    .update(read("public/sw.js"))
    .digest("hex")
    .slice(0, 14);
  writeFileSync(
    "dist/sw.js",
    read("public/sw.js").replace("__VERSION__", hash),
  );
  writeFileSync("dist/index.html", pwa);
  if (!dev) {
    writeFileSync("release/Luma.html", html);
    writeFileSync(
      "release/Luma.zip",
      zipSync({
        "Luma.html": Buffer.from(html),
        "LICENSE.txt": Buffer.from(licenses),
        "Beni oku.txt": Buffer.from(
          "Luma.html dosyasını sabit bir klasöre çıkarıp tarayıcıda açın. Veriler tarayıcıda kalır. Dosyanın yerini veya tarayıcıyı değiştirmeden önce Ayarlar’dan JSON yedeği alın.\nhttps://github.com/hasanyahsitr/luma-planner",
        ),
      }),
    );
  }
  console.log("Luma " + hash);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await compile();
