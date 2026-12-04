import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import { getMusee } from "../core/data.js";
import { AVERTISSEMENT_CONTENU_VISITEUR } from "../core/sanitize.js";
import { limiter, ok, erreur, proteger } from "../tools/commun.js";
import { souvenirsValides } from "../tools/lecture.js";
import { DECLARATIONS_API, LIMITES, executerCode } from "./sandbox.js";

const EXEMPLE = `async () => {
  const reel = await musee.rechercher({ fiction: false, tri: "chronologique" });
  const futur = await musee.rechercher({ fiction: true, tri: "chronologique" });
  const fiches = await musee.consulter(futur.map(o => o.id));
  return { reel: reel.map(o => \`\${o.annee} \${o.titre}\`), futur: fiches.map(f => ({ titre: f.titre, revers: f.revers })) };
}`;

export function enregistrerCodeMode(server: McpServer) {
  server.registerTool(
    "explorer_musee",
    {
      title: "Explorer le musée en un seul appel (code mode)",
      description:
        "Explore le Musée Temporel en un seul appel : exécute une fonction JavaScript `async () => { ... }` dans un bac à sable isolé " +
        "qui a accès à l'objet `musee` (lecture seule). Combinez plusieurs recherches, filtrez, croisez, et ne renvoyez que le résultat utile " +
        "(l'objet retourné est sérialisé en JSON). Pas de réseau, pas de fetch, pas d'import. " +
        `Limites : ${LIMITES.dureeMaxMs} ms, ${LIMITES.appelsMax} appels à musee.*, ${LIMITES.codeMaxCaracteres} caractères de code, ` +
        `${LIMITES.sortieMaxCaracteres} caractères de sortie. ` +
        "Pour AGIR (guider l'écran, créer une visite, déposer un souvenir), utilisez les autres tools : le bac à sable ne fait que lire. " +
        AVERTISSEMENT_CONTENU_VISITEUR +
        "\n\nAPI disponible :\n```ts\n" + DECLARATIONS_API + "\n```\n\nExemple :\n```js\n" + EXEMPLE + "\n```",
      inputSchema: z.object({
        code: z.string().min(10).max(LIMITES.codeMaxCaracteres).describe("Une fonction JavaScript `async () => { ... return resultat; }`."),
      }).strict(),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ code }, extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "code", 20);
        const [m, souvenirs] = await Promise.all([getMusee(), souvenirsValides(30)]);
        const r = await executerCode(code, m, souvenirs);
        const meta = { appels: r.appels, duree_ms: r.duree_ms, logs: r.logs.length ? r.logs : undefined };
        if (!r.ok) return erreur(`Le script a échoué : ${r.erreur}\n${JSON.stringify(meta)}`);
        return ok({ resultat: r.resultat, tronque: r.tronque, ...meta });
      }),
  );
}
