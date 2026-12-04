import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ErreurMusee } from "../core/api.js";
import { autoriser } from "../core/ratelimit.js";

export function ok(donnees: unknown, intro?: string): CallToolResult {
  const json = JSON.stringify(donnees, null, 1);
  return {
    content: [{ type: "text", text: intro ? `${intro}\n${json}` : json }],
    structuredContent: (typeof donnees === "object" && donnees !== null && !Array.isArray(donnees)
      ? donnees
      : { resultat: donnees }) as Record<string, unknown>,
  };
}

export function erreur(message: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text: message }] };
}

/** Exécute un handler en convertissant les erreurs métier en résultat d'erreur lisible par l'IA. */
export async function proteger(fn: () => Promise<CallToolResult> | CallToolResult): Promise<CallToolResult> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ErreurMusee) return erreur(e.message);
    console.error("[tool] erreur interne :", e);
    return erreur("Erreur interne du musée. Réessayez plus tard.");
  }
}

export function clientDe(auth: AuthInfo | undefined): string {
  return auth?.clientId ?? "inconnu";
}

export function limiter(auth: AuthInfo | undefined, categorie: string, max: number): void {
  if (!autoriser(`${categorie}:${clientDe(auth)}`, max)) {
    throw new ErreurMusee(`Trop de requêtes (${categorie}) : maximum ${max} par minute. Patientez un peu.`);
  }
}
