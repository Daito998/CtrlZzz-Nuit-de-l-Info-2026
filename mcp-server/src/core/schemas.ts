import * as z from "zod";

export const TYPES_OEUVRE = ["invention", "decouverte", "evenement", "oeuvre", "aventure-humaine"] as const;
export const TypeOeuvre = z.enum(TYPES_OEUVRE);
export const IdOeuvre = z.string().regex(/^[a-z0-9-]{2,64}$/, "identifiant invalide (minuscules, chiffres, tirets)");
export const Annee = z.number().int().min(2006).max(2046);

/** Format d'une œuvre dans data/oeuvres.json (source de vérité unique, partagée avec le site). */
export const Oeuvre = z.object({
  id: IdOeuvre,
  salle: z.string().max(64),
  titre: z.string().min(1).max(120),
  artiste: z.string().max(120).optional(),
  annee: Annee,
  type: TypeOeuvre,
  fiction: z.boolean(),
  resume: z.string().max(280),
  description: z.string().max(5000),
  promesses: z.array(z.string().max(120)).max(10).optional(),
  revers: z.array(z.string().max(120)).max(10).optional(),
  interaction: z.string().max(500).optional(),
  tags: z.array(z.string().max(40)).max(12),
  image: z.string().max(300).optional(),
  url: z.string().max(300),
});
export type Oeuvre = z.infer<typeof Oeuvre>;

export const Exposition = z.object({
  id: z.string().max(64),
  titre: z.string().max(160),
  description: z.string().max(1000),
  url: z.string().max(300),
});
export type Exposition = z.infer<typeof Exposition>;

/* ---------- Entrées des tools ---------- */

export const RechercheInput = z.object({
  requete: z.string().max(200).optional().describe("Mots-clés libres, ex. « fusion énergie ». Accents et majuscules ignorés."),
  theme: z.string().max(40).optional().describe("Un thème (liste complète renvoyée par lister_salles), ex. « santé », « énergie », « intelligence artificielle »."),
  salle: z.string().max(64).optional().describe("Identifiant d'une salle (voir lister_salles)."),
  annee_min: Annee.optional().describe("Année minimale (2006-2046)."),
  annee_max: Annee.optional().describe("Année maximale (2006-2046)."),
  fiction: z.boolean().optional().describe("true = seulement les souvenirs du futur (imaginés), false = seulement le réel."),
  tri: z.enum(["pertinence", "chronologique"]).optional().describe("chronologique = frise dans l'ordre des années. Défaut : pertinence."),
  limite: z.number().int().min(1).max(50).optional().describe("Nombre maximum de résultats (défaut 10)."),
}).strict();
export type RechercheInput = z.infer<typeof RechercheInput>;

export const ConsulterInput = z.object({
  ids: z.array(IdOeuvre).min(1).max(10).describe("Identifiants des œuvres (1 à 10), obtenus via rechercher_oeuvres ou lister_salles."),
}).strict();

export const VisiteInput = z.object({
  titre: z.string().min(3).max(80).describe("Titre de la visite, affiché au visiteur."),
  etapes: z.array(z.object({
    id: IdOeuvre.describe("Identifiant de l'œuvre."),
    commentaire: z.string().max(200).optional().describe("Ce que le guide dit à cette étape (200 caractères max)."),
  }).strict()).min(2).max(10).describe("Les étapes dans l'ordre (2 à 10)."),
}).strict();

export const SouvenirInput = z.object({
  pseudo: z.string().min(2).max(30).describe("Signature du visiteur."),
  annee: z.number().int().min(2027).max(2046).describe("Année du futur concernée (2027-2046)."),
  texte: z.string().min(10).max(400).describe("Le souvenir du futur : une invention ou un événement imaginé (10 à 400 caractères)."),
  confirmer: z.boolean().optional().describe("Laisser vide au premier appel. true uniquement après accord explicite de l'utilisateur humain."),
  jeton_confirmation: z.string().max(200).optional().describe("Jeton renvoyé par le premier appel, à renvoyer avec confirmer=true."),
}).strict();

export const CODE_ECRAN = /^[A-HJ-NP-Z2-9]{6}$/;
export const GuiderInput = z.object({
  code_ecran: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().toUpperCase() : v),
    z.string().regex(CODE_ECRAN, "code d'écran invalide (6 caractères affichés dans le bandeau en bas du musée, après un clic sur 🤖)"),
  ).describe("Code de 6 caractères affiché dans le bandeau en bas du musée."),
  oeuvre_id: IdOeuvre.describe("Œuvre vers laquelle emmener l'écran."),
  commentaire: z.string().max(300).optional().describe("Phrase du guide affichée en sous-titre."),
}).strict();
