import { readFile } from "node:fs/promises";
import { join } from "node:path";
import * as z from "zod";
import { config } from "../config.js";
import { Exposition, Oeuvre } from "./schemas.js";

export interface Musee {
  oeuvres: Oeuvre[];
  parId: Map<string, Oeuvre>;
  expositions: Exposition[];
  chargeLe: number;
}

const TTL_MS = 60_000;
let cache: Musee | null = null;
let enCours: Promise<Musee> | null = null;

async function lire(nom: string): Promise<unknown> {
  const src = config.dataSource;
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(`${src.replace(/\/$/, "")}/${nom}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Lecture de ${nom} impossible (HTTP ${res.status})`);
    return res.json();
  }
  return JSON.parse(await readFile(join(src, nom), "utf8"));
}

async function charger(): Promise<Musee> {
  const oeuvres = z.array(Oeuvre).parse(await lire("oeuvres.json"));
  const expositions = z.array(Exposition).parse(await lire("expositions.json"));
  const parId = new Map(oeuvres.map((o) => [o.id, o]));
  if (parId.size !== oeuvres.length) throw new Error("oeuvres.json contient des identifiants en double");
  return { oeuvres, parId, expositions, chargeLe: Date.now() };
}

/** Données du musée, rechargées au plus toutes les 60 s. En cas d'erreur, on garde la dernière version valide. */
export async function getMusee(): Promise<Musee> {
  if (cache && Date.now() - cache.chargeLe < TTL_MS) return cache;
  enCours ??= charger()
    .then((m) => (cache = m))
    .catch((err) => {
      if (cache) {
        console.error("[data] rechargement échoué, ancienne version conservée :", err.message);
        cache.chargeLe = Date.now();
        return cache;
      }
      throw err;
    })
    .finally(() => (enCours = null));
  return enCours;
}

/** Pour les tests. */
export function setMusee(oeuvres: Oeuvre[], expositions: Exposition[]): void {
  cache = { oeuvres, parId: new Map(oeuvres.map((o) => [o.id, o])), expositions, chargeLe: Number.MAX_SAFE_INTEGER };
}
