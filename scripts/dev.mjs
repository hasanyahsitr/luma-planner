import { watch } from "node:fs";
import { compile } from "./build.mjs";
await compile(true);
await import("./serve.mjs");
let timer;
for (const folder of ["src", "public", "assets"])
  watch(folder, () => {
    clearTimeout(timer);
    timer = setTimeout(() => compile(true).catch(console.error), 150);
  });
