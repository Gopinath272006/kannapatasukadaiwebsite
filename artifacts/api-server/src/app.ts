import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import fs from "node:fs";
import path from "node:path";
import pinoHttp from "pino-http";
import { ensureAuthorizedRuntime, loadServerEnv } from "./lib/deployment-guard.mjs";
import { logger } from "./lib/logger";
import router from "./routes";

loadServerEnv();

const app: Express = express();

const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.size > 0 && allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

app.use("/api", router);

if (process.env.SERVE_FRONTEND === "true") {
  const distCandidates = [
    process.env.FRONTEND_DIST_DIR
      ? path.resolve(process.cwd(), process.env.FRONTEND_DIST_DIR)
      : "",
    path.resolve(process.cwd(), "artifacts/tsdd-eclat/dist/public"),
    path.resolve(process.cwd(), "../tsdd-eclat/dist/public"),
  ].filter(Boolean);
  const publicDir = distCandidates.find((p) => fs.existsSync(p));
  if (publicDir) {
    app.use(async (_req, res, next) => {
      const auth = await ensureAuthorizedRuntime();
      if (!auth.authorized) {
        res.status(403).type("text/plain").send("Deployment not authorized.");
        return;
      }
      next();
    });
    app.use(express.static(publicDir));
    app.get("/*splat", (_req, res) => {
      res.sendFile(path.join(publicDir, "index.html"));
    });
  }
}

export default app;
