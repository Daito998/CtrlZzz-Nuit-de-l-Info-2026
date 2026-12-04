/**
 * Stockage minimal en fichiers JSON (pas de dépendance native, fonctionne sur n'importe quel Node ≥ 22).
 * Écritures atomiques (fichier temporaire + rename) et sérialisées.
 */
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "../config.js";

export type StatutSouvenir = "en_attente" | "quarantaine" | "valide" | "rejete";
export interface Souvenir {
  id: string;
  pseudo: string;
  annee: number;
  texte: string;
  statut: StatutSouvenir;
  motifs_suspects: string[];
  depose_par: string;
  depose_le: string;
}

class FichierJson<T> {
  private donnees: T[] | null = null;
  private file: Promise<unknown> = Promise.resolve();
  constructor(private nom: string) {}

  private chemin() {
    return join(config.storageDir, this.nom);
  }

  async tout(): Promise<T[]> {
    if (this.donnees) return this.donnees;
    try {
      this.donnees = JSON.parse(await readFile(this.chemin(), "utf8")) as T[];
    } catch {
      this.donnees = [];
    }
    return this.donnees;
  }

  /** Modifie la collection puis l'écrit sur disque (une modification à la fois). */
  async modifier<R>(fn: (items: T[]) => R): Promise<R> {
    const tache = this.file.then(async () => {
      const items = await this.tout();
      const r = fn(items);
      await mkdir(config.storageDir, { recursive: true });
      const tmp = `${this.chemin()}.${process.pid}.tmp`;
      await writeFile(tmp, JSON.stringify(items, null, 2));
      await rename(tmp, this.chemin());
      return r;
    });
    this.file = tache.catch(() => {});
    return tache;
  }
}

export const souvenirs = new FichierJson<Souvenir>("souvenirs.json");

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O/1/I
export function codeAleatoire(n: number): string {
  const octets = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(octets, (b) => ALPHABET[b % ALPHABET.length]).join("");
}
