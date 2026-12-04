/** Limiteur à fenêtre glissante, en mémoire (suffisant pour une instance unique). */
const fenetres = new Map<string, number[]>();

export function autoriser(cle: string, max: number, fenetreMs = 60_000): boolean {
  const maintenant = Date.now();
  const hits = (fenetres.get(cle) ?? []).filter((t) => maintenant - t < fenetreMs);
  if (hits.length >= max) {
    fenetres.set(cle, hits);
    return false;
  }
  hits.push(maintenant);
  fenetres.set(cle, hits);
  return true;
}

setInterval(() => {
  const maintenant = Date.now();
  for (const [k, v] of fenetres) if (v.every((t) => maintenant - t > 120_000)) fenetres.delete(k);
}, 60_000).unref();
