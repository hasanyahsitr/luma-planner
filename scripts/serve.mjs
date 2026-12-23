import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".txt": "text/plain",
};
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  try {
    const file = req.url.split("?")[0].slice(1) || "index.html";
    if (!/^[a-zA-Z0-9.-]+$/.test(file) || !mime[extname(file)]) throw Error();
    const data = await readFile("dist/" + file);
    res.writeHead(200, {
      "Content-Type": mime[extname(file)],
      "Cache-Control": "no-cache",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
