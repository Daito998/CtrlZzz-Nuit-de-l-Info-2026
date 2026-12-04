/**
 * Visites guidées SANS stockage : tout le parcours tient dans le lien, signé (HMAC) par le serveur.
 * Le site vérifie la signature via /api/visite avant d'afficher les commentaires :
 * impossible de fabriquer une fausse visite avec un texte trompeur au nom du musée.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import * as z from "zod";
import { config } from "../config.js";
import { IdOeuvre } from "./schemas.js";

const Contenu = z.object({
  t: z.string().max(80),
  e: z.array(z.tuple([IdOeuvre, z.string().max(200)])).min(1).max(10),
});
export type ContenuVisite = z.infer<typeof Contenu>;

function signer(payload: string) {
  return createHmac("sha256", config.confirmSecret).update(`visite|${payload}`).digest("base64url").slice(0, 22);
}

export function encoderVisite(c: ContenuVisite): string {
  const payload = Buffer.from(JSON.stringify(c)).toString("base64url");
  return `${payload}.${signer(payload)}`;
}

export function decoderVisite(jeton: string): ContenuVisite | null {
  if (jeton.length > 6000) return null;
  const [payload, sig] = jeton.split(".");
  if (!payload || !sig) return null;
  const attendu = Buffer.from(signer(payload));
  const recu = Buffer.from(sig);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return null;
  try {
    return Contenu.parse(JSON.parse(Buffer.from(payload, "base64url").toString("utf8")));
  } catch {
    return null;
  }
}
