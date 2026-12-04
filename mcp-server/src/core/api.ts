/**
 * Logique métier PURE et synchrone du musée.
 * Partagée par les tools classiques (/mcp), le bac à sable du code mode (/mcp/code) et les tests.
 */
import { config } from "../config.js";
import type { Musee } from "./data.js";
import type { Oeuvre, RechercheInput } from "./schemas.js";

export class ErreurMusee extends Error {}

/** Chemin relatif du site (./salles/...) → URL absolue. */
export function lienAbsolu(url: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return `${config.siteUrl}/${url.replace(/^\.?\//, "")}`;
}

export function normaliser(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function resumeOeuvre(o: Oeuvre) {
  return { id: o.id, salle: o.salle, titre: o.titre, annee: o.annee, fiction: o.fiction, resume: o.resume, url: lienAbsolu(o.url) };
}

export function listerSalles(m: Musee) {
  return m.expositions.map((e) => ({
    id: e.id,
    titre: e.titre,
    description: e.description,
    url: lienAbsolu(e.url),
    oeuvres: m.oeuvres.filter((o) => o.salle === e.id).map((o) => ({ id: o.id, titre: o.titre, annee: o.annee, fiction: o.fiction })),
  }));
}

/** Thèmes disponibles pour rechercher_oeuvres (theme), du plus fréquent au moins fréquent. */
export function listerThemes(m: Musee): string[] {
  const n = new Map<string, number>();
  for (const o of m.oeuvres) for (const t of o.tags) n.set(t, (n.get(t) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

export function rechercherOeuvres(m: Musee, q: RechercheInput) {
  const mots = q.requete ? normaliser(q.requete).split(/[^a-z0-9]+/).filter((w) => w.length > 1) : [];
  const theme = q.theme ? normaliser(q.theme) : null;
  const resultats: { o: Oeuvre; score: number }[] = [];
  for (const o of m.oeuvres) {
    if (q.salle && o.salle !== q.salle) continue;
    if (q.fiction !== undefined && o.fiction !== q.fiction) continue;
    if (q.annee_min !== undefined && o.annee < q.annee_min) continue;
    if (q.annee_max !== undefined && o.annee > q.annee_max) continue;
    const tags = o.tags.map(normaliser);
    if (theme && !tags.some((t) => t === theme || (theme.length >= 3 && t.includes(theme)))) continue;
    let score = 1;
    if (mots.length) {
      const champs = [normaliser(o.titre), tags.join(" "), normaliser(o.resume), normaliser(`${o.description} ${o.artiste ?? ""}`)];
      const poids = [3, 2, 1, 0.5];
      score = 0;
      for (const w of mots) champs.forEach((c, i) => (score += c.includes(w) ? poids[i] : 0));
      if (score === 0) continue;
    }
    resultats.push({ o, score });
  }
  if (q.tri === "chronologique") resultats.sort((a, b) => a.o.annee - b.o.annee);
  else resultats.sort((a, b) => b.score - a.score || a.o.annee - b.o.annee);
  return { total: resultats.length, resultats: resultats.slice(0, q.limite ?? 10).map((r) => resumeOeuvre(r.o)) };
}

export function consulterOeuvres(m: Musee, ids: string[]) {
  const oeuvres = verifierIds(m, ids);
  return oeuvres.map((o) => {
    const salle = m.expositions.find((e) => e.id === o.salle);
    return {
      ...o,
      url: lienAbsolu(o.url),
      image: o.image ? lienAbsolu(o.image) : undefined,
      salle: salle ? { id: salle.id, titre: salle.titre } : { id: o.salle },
      avertissement: o.fiction ? "Souvenir du futur : imaginé par l'équipe, ce n'est pas un fait réel." : undefined,
    };
  });
}

/** Vérifie que tous les ids existent (liste fermée). */
export function verifierIds(m: Musee, ids: string[]): Oeuvre[] {
  const inconnus = ids.filter((id) => !m.parId.has(id));
  if (inconnus.length) throw new ErreurMusee(`Identifiants inconnus : ${inconnus.join(", ")}. Utilisez rechercher_oeuvres ou lister_salles pour les trouver.`);
  return ids.map((id) => m.parId.get(id)!);
}
