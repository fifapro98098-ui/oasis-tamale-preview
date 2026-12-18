const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const ALLOWED_ROOT_FILES = new Set([
  "index.html",
  "styles.css",
  "menu-data.js",
  "app.js"
]);

function resolveRequestPath(urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent((urlPath || "/").split("?")[0]);
  } catch {
    return null;
  }

  if (cleanPath === "/" || cleanPath === "") {
    return path.join(ROOT_DIR, "index.html");
  }

  if (cleanPath === "/favicon.ico") {
    return path.join(ROOT_DIR, "assets", "favicon.ico");
  }

  const normalized = path.posix.normalize(cleanPath).replace(/^\/+/, "");
  if (normalized.includes("..") || normalized.startsWith(".")) {
    return null;
  }

  if (ALLOWED_ROOT_FILES.has(normalized)) {
    return path.join(ROOT_DIR, normalized);
  }

  if (normalized.startsWith("assets/")) {
    const candidate = path.resolve(ROOT_DIR, normalized);
    const assetsRoot = path.resolve(ROOT_DIR, "assets");
    if (candidate.startsWith(assetsRoot + path.sep)) {
      return candidate;
    }
  }

  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const filePath = resolveRequestPath(req.url);
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const isAsset = ext === ".webp" || ext === ".png" || ext === ".jpg" || ext === ".jpeg" || ext === ".svg";
    const cacheControl = isAsset
      ? "public, max-age=2592000, immutable"
      : "public, max-age=300";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff"
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Oasis Lounge Tamale server listening at http://localhost:${PORT}`);
});
