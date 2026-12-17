import type { NextFunction, Request, Response } from "express";
import {
  ensureAuthorizedRuntime,
  verifyExternalLicenseToken,
  type LicenseClaims,
} from "../lib/deployment-guard.mjs";

export interface AuthorizedRequest extends Request {
  deploymentClaims?: LicenseClaims;
}

export async function requireAuthorizedDeployment(
  req: AuthorizedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const presentedToken =
    req.header("x-deployment-token") || req.header("x-license-token");

  if (presentedToken) {
    const tokenCheck = await verifyExternalLicenseToken(presentedToken);
    if (!tokenCheck.authorized) {
      res.status(403).json({
        error: "Presented deployment authorization token is invalid or not bound to this instance.",
        code: "DEPLOYMENT_TOKEN_REJECTED",
        reason: tokenCheck.reason || "invalid_token",
      });
      return;
    }
  }

  const auth = await ensureAuthorizedRuntime();
  if (!auth.authorized) {
    res.status(403).json({
      error: "This application deployment is not authorized.",
      code: "DEPLOYMENT_UNAUTHORIZED",
      reason: auth.reason || "unauthorized",
    });
    return;
  }

  req.deploymentClaims = auth.claims;
  next();
}
