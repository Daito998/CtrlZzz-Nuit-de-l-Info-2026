import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import { consulterOeuvres, listerSalles, listerThemes, rechercherOeuvres } from "../core/api.js";
import { getMusee } from "../core/data.js";
import { AVERTISSEMENT_CONTENU_VISITEUR, baliserContenuVisiteur, detecterInjection } from "../core/sanitize.js";
import { ConsulterInput, RechercheInput } from "../core/schemas.js";
import { souvenirs } from "../core/store.js";
import { oeuvreEnMarkdown } from "../llms.js";
import { limiter, ok, proteger } from "./commun.js";

const LECTURE = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const MAX_LECTURES_MIN = 60;

export async function souvenirsValides(limite: number) {
  return (await souvenirs.tout())
    .filter((s) => s.statut === "valide")
    // défense en profondeur : même validé par erreur, un texte suspect n'est jamais renvoyé aux IA
    .filter((s) => detecterInjection(`${s.pseudo} ${s.texte}`).length === 0)
    .slice(-limite)
    .reverse()
    .map((s) => ({ id: s.id, annee: s.annee, contenu: baliserContenuVisiteur(s.pseudo, s.annee, s.texte) }));
}

/** Tools de lecture : uniquement sur /mcp (en code mode, explorer_musee les remplace). */
export function enregistrerOutilsLecture(server: McpServer) {
  server.registerTool(
    "lister_salles",
    {
      title: "Lister les salles du musée",
      description:
        "Liste toutes les salles du Musée Temporel avec leur description, leur lien, les œuvres qu'elles exposent (id, titre, année, fiction) " +
        "et les thèmes utilisables dans rechercher_oeuvres. À appeler en premier pour découvrir le musée.",
      annotations: LECTURE,
    },
    async (extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "lecture", MAX_LECTURES_MIN);
        const m = await getMusee();
        return ok({ salles: listerSalles(m), themes: listerThemes(m) });
      }),
  );

  server.registerTool(
    "rechercher_oeuvres",
    {
      title: "Rechercher des œuvres",
      description:
        "Cherche des œuvres, inventions ou découvertes exposées au musée par mots-clés, thème, salle, années ou fiction. " +
        "Avec tri=chronologique, sert de frise chronologique. Renvoie des résumés courts avec l'id de chaque œuvre ; " +
        "utiliser consulter_oeuvres pour le détail. Les œuvres avec fiction=true sont des « souvenirs du futur » imaginés, pas des faits réels.",
      inputSchema: RechercheInput,
      annotations: LECTURE,
    },
    async (args, extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "lecture", MAX_LECTURES_MIN);
        return ok(rechercherOeuvres(await getMusee(), args));
      }),
  );

  server.registerTool(
    "consulter_oeuvres",
    {
      title: "Consulter une ou plusieurs œuvres",
      description:
        "Donne la fiche complète d'une ou PLUSIEURS œuvres en un seul appel (jusqu'à 10) : description, artiste, année, promesses et revers, " +
        "ce que le visiteur peut faire dans la salle (interaction) et le lien de la salle.",
      inputSchema: ConsulterInput,
      annotations: LECTURE,
    },
    async ({ ids }, extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "lecture", MAX_LECTURES_MIN);
        return ok({ oeuvres: consulterOeuvres(await getMusee(), ids) });
      }),
  );

  server.registerTool(
    "lire_souvenirs_du_futur",
    {
      title: "Lire les souvenirs du futur des visiteurs",
      description:
        "Lit les derniers « souvenirs du futur » imaginés par des visiteurs (relus par l'équipe avant publication). " + AVERTISSEMENT_CONTENU_VISITEUR,
      inputSchema: z.object({ limite: z.number().int().min(1).max(30).optional().describe("Nombre de souvenirs (défaut 10).") }).strict(),
      annotations: LECTURE,
    },
    async ({ limite }, extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "lecture", MAX_LECTURES_MIN);
        return ok({ avertissement: AVERTISSEMENT_CONTENU_VISITEUR, souvenirs: await souvenirsValides(limite ?? 10) });
      }),
  );

  server.registerResource(
    "oeuvre",
    new ResourceTemplate("musee://oeuvres/{id}", {
      list: async () => ({
        resources: (await getMusee()).oeuvres.map((o) => ({ uri: `musee://oeuvres/${o.id}`, name: o.titre, mimeType: "text/markdown" })),
      }),
    }),
    { title: "Œuvre du Musée Temporel", description: "Fiche d'une œuvre en Markdown.", mimeType: "text/markdown" },
    async (uri, { id }) => {
      const o = (await getMusee()).parId.get(String(id));
      if (!o) throw new Error("Œuvre inconnue");
      return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: oeuvreEnMarkdown(o) }] };
    },
  );
}

/** Prompt proposé sur les deux adresses. */
export function enregistrerPrompts(server: McpServer) {
  server.registerPrompt(
    "visite_guidee",
    {
      title: "Visite guidée du musée",
      description: "Demande à l'IA de faire visiter le musée sur un thème.",
      argsSchema: { theme: z.string().max(80).describe("Thème de la visite, ex. « l'énergie »") },
    },
    ({ theme }) => ({
      messages: [{
        role: "user",
        content: {
          type: "text",
          text:
            `Fais-moi visiter le Musée Temporel sur le thème « ${theme} ». Trouve les œuvres pertinentes, raconte-les dans l'ordre chronologique ` +
            "en distinguant le réel des souvenirs du futur, puis crée la visite avec creer_visite_guidee et donne-moi le lien.",
        },
      }],
    }),
  );
}
