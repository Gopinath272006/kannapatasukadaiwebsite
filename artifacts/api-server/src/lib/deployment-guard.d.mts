export declare const UNAUTHORIZED_TERMINAL_LINES: string[];

export interface LicenseClaims {
  jti: string;
  iss: string;
  sub: string;
  env?: string;
  origin?: string;
  scopes?: string[];
  iat: number;
  exp: number;
  cnf?: {
    fpt: string;
  };
}

export interface AuthorizationResult {
  authorized: boolean;
  reason?: string;
  claims?: LicenseClaims;
}

export function loadServerEnv(): void;
export function computeServerFingerprint(overrides?: {
  instanceId?: string;
  deploymentOrigin?: string;
  machineId?: string;
}): string;
export function verifyTokenSignatureAndClaims(
  token: string,
  expected: {
    publicKeyPem: string;
    instanceId: string;
    deploymentOrigin: string;
    serverFingerprint: string;
    environment: string;
  },
): { valid: boolean; reason?: string; claims?: LicenseClaims };
export function clearAuthorizationCache(): void;
export function verifyExternalLicenseToken(
  token: string,
  options?: { machineId?: string },
): Promise<AuthorizationResult>;
export function ensureAuthorizedRuntime(options?: {
  forceIntrospect?: boolean;
}): Promise<AuthorizationResult>;
export function printUnauthorizedTermination(): void;
export function enforceStartupAuthorization(): Promise<AuthorizationResult>;
