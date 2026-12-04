import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(here, "..");

function list(v: string | undefined): string[] {
  return (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

function defaultDataSource(): string {
  const repoData = resolve(projectDir, "..", "data");
  return existsSync(resolve(repoData, "oeuvres.json")) ? repoData : resolve(projectDir, "data");
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? "127.0.0.1",
  allowedHosts: list(process.env.ALLOWED_HOSTS),
  siteUrl: (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  siteOrigins: list(process.env.SITE_ORIGINS),
  dataSource: process.env.DATA_SOURCE || defaultDataSource(),
  adminToken: process.env.ADMIN_TOKEN ?? "",
  confirmSecret: process.env.CONFIRM_SECRET || crypto.randomUUID(),
  storageDir: resolve(projectDir, process.env.STORAGE_DIR ?? "storage"),
  serveSiteDir: process.env.SERVE_SITE_DIR ? resolve(projectDir, process.env.SERVE_SITE_DIR) : "",
  trustProxy: process.env.TRUST_PROXY ?? "",
};
