/** Contenu lisible par n'importe quelle IA, même sans MCP : /llms.txt, /llms-full.txt, /oeuvres/<id>.md */
import { config } from "./config.js";
import { lienAbsolu } from "./core/api.js";
import type { Musee } from "./core/data.js";
import type { Oeuvre } from "./core/schemas.js";

export function oeuvreEnMarkdown(o: Oeuvre): string {
  return [
    `# ${o.titre} (${o.annee})`,
    "",
    o.fiction ? "> Souvenir du futur : œuvre imaginée, ce n'est pas un fait réel." : "> Œuvre du musée.",
    "",
    `- Identifiant : \`${o.id}\``,
    o.artiste ? `- Artiste / origine : ${o.artiste}` : "",
    `- Thèmes : ${o.tags.join(", ")}`,
    `- Salle : ${lienAbsolu(o.url)}`,
    "",
    o.description,
    o.promesses?.length ? `\n**Promesses :** ${o.promesses.join(" · ")}` : "",
    o.revers?.length ? `**Revers :** ${o.revers.join(" · ")}` : "",
    o.interaction ? `\n**Dans la salle :** ${o.interaction}` : "",
    "",
  ].filter((l) => l !== "").join("\n");
}

export function llmsTxt(m: Musee): string {
  return [
    "# Le Musée Temporel",
    "",
    "> Musée virtuel des réussites de l'Humanité, de 2006 à 2046 : des œuvres réelles et des « souvenirs du futur » imaginés. " +
      "Projet Nuit de l'Info 2026, équipe CtrlZzz.",
    "",
    "## Utiliser le musée depuis une IA (MCP, sans clé)",
    "",
    `- Tools classiques : ${config.siteUrl}/mcp`,
    `- Code mode (plusieurs infos en un appel) : ${config.siteUrl}/mcp/code`,
    "",
    "## Salles",
    "",
    ...m.expositions.map((e) => `- [${e.titre}](${lienAbsolu(e.url)}) : ${e.description}`),
    "",
    "## Œuvres",
    "",
    ...m.oeuvres.map((o) => `- [${o.titre}](${config.siteUrl}/oeuvres/${o.id}.md) (${o.annee}${o.fiction ? ", fiction" : ""}) : ${o.resume}`),
    "",
    "## Optionnel",
    "",
    `- [Tout le contenu en un fichier](${config.siteUrl}/llms-full.txt)`,
    "",
  ].join("\n");
}

export function llmsFullTxt(m: Musee): string {
  return [llmsTxt(m), "---", "", ...m.oeuvres.map(oeuvreEnMarkdown)].join("\n");
}
