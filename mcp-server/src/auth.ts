import { createHash, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { config } from "./config.js";

function hash(s: string) {
  return createHash("sha256").update(s).digest();
}

/** Le seul token du système : celui de l'équipe, pour la modération. Comparaison en temps constant. */
export function verifierAdmin(token: string): boolean {
  return !!config.adminToken && timingSafeEqual(hash(token), hash(config.adminToken));
}

export function lireBearer(req: Request): string | null {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? "");
  return m ? m[1].trim() : null;
}

/**
 * Les visiteurs n'ont pas de token (lecture et balade publiques, comme le site).
 * On identifie seulement le client par son IP, pour le rate-limit et les jetons de confirmation.
 */
export function identifierClient(req: Request & { auth?: AuthInfo }, _res: Response, next: NextFunction) {
  const ip = req.ip ?? "inconnue";
  req.auth = { token: "", clientId: `visiteur@${ip}`, scopes: [], extra: { ip } };
  next();
}
