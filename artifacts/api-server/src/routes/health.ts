import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";
import { ensureAuthorizedRuntime } from "../lib/deployment-guard.mjs";

const router: IRouter = Router();

router.get("/healthz", async (_req, res) => {
  const auth = await ensureAuthorizedRuntime();
  if (!auth.authorized) {
    res.status(503).json({ status: "unauthorized" });
    return;
  }
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

export default router;
