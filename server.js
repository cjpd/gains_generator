// Lightweight static server + OpenAI image proxy.
// Usage:
//   OPENAI_API_KEY=sk-... node server.js
// Serves ./public at http://localhost:3000 and exposes POST /api/image

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY
const mimeTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { "Access-Control-Allow-Origin": "*", ...headers });
  res.end(body);
};

const handleStatic = (req, res) => {
  const urlPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.join(PUBLIC_DIR, decodeURIComponent(urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    return send(res, 403, "Forbidden");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      return send(res, 404, "Not found");
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = mimeTypes[ext] || "application/octet-stream";
    send(res, 200, data, { "Content-Type": type });
  });
};

const handleImageProxy = async (req, res, body) => {
  if (!API_KEY) {
    return send(res, 500, JSON.stringify({ error: "OPENAI_API_KEY missing" }), { "Content-Type": "application/json" });
  }
  try {
    const { prompt, size = "1024x1024" } = JSON.parse(body || "{}");
    if (!prompt) {
      return send(res, 400, JSON.stringify({ error: "prompt required" }), { "Content-Type": "application/json" });
    }
    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt,
        size,
      }),
    });
    if (!response.ok) {
      const text = await response.text();
      return send(res, response.status, text || "Upstream error");
    }
    const data = await response.json();
    const url = data?.data?.[0]?.url;
    return send(res, 200, JSON.stringify({ url }), { "Content-Type": "application/json" });
  } catch (error) {
    console.error("Proxy error", error);
    return send(res, 500, JSON.stringify({ error: "Proxy failure" }), { "Content-Type": "application/json" });
  }
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    return send(res, 204, "", {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
  }

  if (req.url.startsWith("/api/image") && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => handleImageProxy(req, res, body));
    return;
  }

  handleStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT} (serving /public).`);
  console.log(`POST /api/image proxied to OpenAI (key via OPENAI_API_KEY).`);
});
