#!/usr/bin/env node
/**
 * Local dev server with live reload (requires deployment authorization)
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const mime = require("mime-types");
const WebSocket = require("ws");
const chokidar = require("chokidar");

const PORT = process.env.PORT || 5173;
const FRONTEND_DIR = path.join(__dirname, "artifacts/tsdd-eclat");

async function startServer() {
  const { enforceStartupAuthorization } = await import(
    "./artifacts/api-server/src/lib/deployment-guard.mjs"
  );
  await enforceStartupAuthorization();

  const clients = new Set();

  const watcher = chokidar.watch(
    [
      path.join(FRONTEND_DIR, "src"),
      path.join(FRONTEND_DIR, "index.html"),
      path.join(FRONTEND_DIR, "tailwind.config.ts"),
    ],
    {
      ignored: /node_modules/,
      persistent: true,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 100 },
    },
  );

  watcher.on("change", (filepath) => {
    console.log(`Changed: ${path.relative(FRONTEND_DIR, filepath)}`);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: "reload" }));
      }
    });
  });

  watcher.on("error", (error) => {
    console.error("Watcher error:", error);
  });

  const server = http.createServer((req, res) => {
    if (req.url === "/__livereload__") {
      res.writeHead(400);
      res.end("Use WebSocket");
      return;
    }

    if (req.url === "/" || req.url.endsWith(".html")) {
      const filePath =
        req.url === "/"
          ? path.join(FRONTEND_DIR, "index.html")
          : path.join(FRONTEND_DIR, req.url);

      fs.readFile(filePath, "utf-8", (err, content) => {
        if (err) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("404 Not Found");
          return;
        }

        const liveReloadScript = `
        <script>
          (function() {
            function setupLiveReload() {
              const ws = new WebSocket('ws://localhost:${PORT}');
              ws.onmessage = (e) => {
                if (JSON.parse(e.data).type === 'reload') {
                  location.reload();
                }
              };
              ws.onclose = () => setTimeout(setupLiveReload, 1000);
            }
            setupLiveReload();
          })();
        </script>
      `;

        const modified = content.replace("</body>", liveReloadScript + "</body>");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(modified);
      });
      return;
    }

    const filePath = path.join(FRONTEND_DIR, req.url);
    const normalized = path.normalize(filePath);

    if (!normalized.startsWith(path.normalize(FRONTEND_DIR))) {
      res.writeHead(403, { "Content-Type": "text/plain" });
      res.end("Forbidden");
      return;
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        if (err.code === "ENOENT") {
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("404 Not Found");
        } else {
          res.writeHead(500, { "Content-Type": "text/plain" });
          res.end("Server Error");
        }
      } else {
        const contentType = mime.lookup(filePath) || "application/octet-stream";
        res.writeHead(200, {
          "Content-Type": contentType,
          "Cache-Control": "no-cache",
        });
        res.end(content);
      }
    });
  });

  const wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    clients.add(ws);
    ws.onclose = () => clients.delete(ws);
    ws.onerror = () => clients.delete(ws);
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Authorized dev server running at http://localhost:${PORT}`);
  });

  process.on("SIGINT", () => {
    watcher.close();
    server.close();
    process.exit(0);
  });
}

startServer().catch(() => {
  process.exit(1);
});
