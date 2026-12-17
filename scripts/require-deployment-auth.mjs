#!/usr/bin/env node
import { enforceStartupAuthorization } from "../artifacts/api-server/src/lib/deployment-guard.mjs";

await enforceStartupAuthorization();
