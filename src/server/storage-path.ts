import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let resolvedDataDir: string | null = null;
let isEphemeralEnvCached: boolean | null = null;

export function isServerlessEphemeralEnv(): boolean {
  if (isEphemeralEnvCached !== null) return isEphemeralEnvCached;
  if (process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)) {
    isEphemeralEnvCached = true;
    return true;
  }
  try {
    fs.accessSync(process.cwd(), fs.constants.W_OK);
    isEphemeralEnvCached = false;
    return false;
  } catch {
    isEphemeralEnvCached = true;
    return true;
  }
}

export function getWritableDataDir(): string {
  if (resolvedDataDir) return resolvedDataDir;

  if (!isServerlessEphemeralEnv()) {
    resolvedDataDir = process.cwd();
    return resolvedDataDir;
  }

  const tmpDir = path.join(os.tmpdir(), "eduka-web-data");
  try {
    fs.mkdirSync(tmpDir, { recursive: true });
  } catch {
    // Fallback gracefully; writes will degrade to in-memory cache
  }
  resolvedDataDir = tmpDir;
  return resolvedDataDir;
}

export function getDataFilePath(filename: string): string {
  return path.join(getWritableDataDir(), filename);
}

export function readJsonFileSafe<T>(filename: string): T | null {
  const primaryPath = getDataFilePath(filename);
  try {
    if (fs.existsSync(primaryPath)) {
      return JSON.parse(fs.readFileSync(primaryPath, "utf8")) as T;
    }
  } catch {
    // Fall through to bundled seed check
  }

  // On serverless /tmp cold start, try reading a bundled copy from process.cwd() if present
  const bundledPath = path.join(process.cwd(), filename);
  if (bundledPath !== primaryPath) {
    try {
      if (fs.existsSync(bundledPath)) {
        return JSON.parse(fs.readFileSync(bundledPath, "utf8")) as T;
      }
    } catch {
      // Ignore read errors
    }
  }

  return null;
}

export function writeJsonFileSafe(filename: string, data: unknown): boolean {
  const targetPath = getDataFilePath(filename);
  try {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}
