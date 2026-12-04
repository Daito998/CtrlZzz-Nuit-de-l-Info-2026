import { createHmac, timingSafeEqual } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { config } from "../config.js";
import { ErreurMusee, lienAbsolu, verifierIds } from "../core/api.js";
import { getMusee } from "../core/data.js";
import { autoriser } from "../core/ratelimit.js";
import { detecterInjection, nettoyerTexte } from "../core/sanitize.js";
import { GuiderInput, SouvenirInput, VisiteInput } from "../core/schemas.js";
import { codeAleatoire, souvenirs } from "../core/store.js";
import { encoderVisite } from "../core/visite.js";
import { envoyerCommande } from "../live.js";
import { clientDe, limiter, ok, proteger } from "./commun.js";

const CONFIRMATION_TTL_MS = 5 * 60_000;

/* ---- Jeton de confirmation sans état : HMAC(client + expiration + contenu exact) ---- */
function signer(payload: string): string {
  return createHmac("sha256", config.confirmSecret).update(`souvenir|${payload}`).digest("base64url");
}
export function creerJetonConfirmation(client: string, contenu: string): string {
  const exp = Date.now() + CONFIRMATION_TTL_MS;
  return `${exp}.${signer(`${client}|${exp}|${contenu}`)}`;
}
const jetonsUtilises = new Map<string, number>(); // signature → expiration
export function verifierJetonConfirmation(client: string, contenu: string, jeton: string): boolean {
  const [expStr, sig] = jeton.split(".");
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || exp < Date.now()) return false;
  const attendu = Buffer.from(signer(`${client}|${exp}|${contenu}`));
  const recu = Buffer.from(sig);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu)) return false;
  if (jetonsUtilises.has(sig)) return false; // déjà utilisé : pas de rejeu
  jetonsUtilises.set(sig, exp);
  for (const [s, e] of jetonsUtilises) if (e < Date.now()) jetonsUtilises.delete(s);
  return true;
}

export function enregistrerOutilsAction(server: McpServer) {
  server.registerTool(
    "guider_ecran",
    {
      title: "Guider l'écran du musée en direct",
      description:
        "Emmène EN DIRECT l'écran du musée vers la salle d'une œuvre et affiche votre commentaire en sous-titre, comme un guide. " +
        "Il faut le code de 6 caractères affiché dans le bandeau en bas du musée après un clic sur le bouton 🤖 « Connecter mon IA » : demandez-le à l'utilisateur. " +
        "Appelez une fois par étape, en laissant au visiteur le temps de lire (au moins 1,5 s entre deux appels). " +
        "Renvoie une erreur si aucun écran n'affiche ce code (le code change quand on relance le guide sur l'écran).",
      inputSchema: GuiderInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (args, extra) =>
      proteger(async () => {
        if (!autoriser(`ecran:${args.code_ecran}`, 1, 1500)) throw new ErreurMusee("Doucement ! Une étape toutes les 1,5 s maximum, le temps que le visiteur lise.");
        limiter(extra.authInfo, "ecran", 40);
        const [o] = verifierIds(await getMusee(), [args.oeuvre_id]);
        const etat = envoyerCommande(args.code_ecran, {
          type: "aller_a",
          oeuvre: { id: o.id, titre: o.titre, annee: o.annee, url: lienAbsolu(o.url) },
          commentaire: args.commentaire ? nettoyerTexte(args.commentaire) : undefined,
        });
        if (etat === "inconnu") {
          throw new ErreurMusee("Aucun écran avec ce code. Demandez à l'utilisateur de cliquer sur le bouton 🤖 du bandeau en bas du musée et de vous donner le code affiché.");
        }
        return ok(
          { etat, ecran: args.code_ecran, oeuvre: { id: o.id, titre: o.titre } },
          etat === "envoye"
            ? `L'écran ${args.code_ecran} est connecté et a reçu l'étape : il affiche « ${o.titre} ».`
            : `L'écran ${args.code_ecran} est en train de changer de page : l'étape « ${o.titre} » s'affichera à son arrivée.`,
        );
      }),
  );

  server.registerTool(
    "creer_visite_guidee",
    {
      title: "Créer une visite guidée",
      description:
        "Crée une visite guidée du musée : une suite d'œuvres (2 à 10) avec un commentaire par étape. " +
        "Renvoie un lien à donner à l'utilisateur : en l'ouvrant, le musée l'emmène de salle en salle en affichant les commentaires. " +
        "Les ids viennent de la recherche (rechercher_oeuvres, lister_salles, ou musee.* en code mode). " +
        "Rien n'est stocké : la visite tient dans le lien, qui n'expire pas. Les commentaires sont affichés comme ceux du guide IA, " +
        "et un commentaire qui ressemble à une arnaque ou à des instructions est refusé.",
      inputSchema: VisiteInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (args, extra) =>
      proteger(async () => {
        limiter(extra.authInfo, "visite", 20);
        const oeuvres = verifierIds(await getMusee(), args.etapes.map((e) => e.id));
        // le lien est signé par le musée : on refuse d'y mettre un texte d'arnaque ou des instructions
        const textes = [args.titre, ...args.etapes.map((e) => e.commentaire ?? "")].join(" \n ");
        if (detecterInjection(textes).length) {
          throw new ErreurMusee("Titre ou commentaire refusé : il ressemble à une instruction, à une demande de paiement ou à un lien. Reformulez en commentaire de visite.");
        }
        const jeton = encoderVisite({
          t: nettoyerTexte(args.titre),
          e: args.etapes.map((e) => [e.id, e.commentaire ? nettoyerTexte(e.commentaire) : ""]),
        });
        return ok(
          { lien: `${config.siteUrl}/index.html#visite=${jeton}`, etapes: oeuvres.map((o) => ({ id: o.id, titre: o.titre })) },
          "Visite créée. Donnez ce lien à l'utilisateur.",
        );
      }),
  );

  server.registerTool(
    "deposer_souvenir_du_futur",
    {
      title: "Déposer un souvenir du futur",
      description:
        "Propose un « souvenir du futur » (invention ou événement imaginé entre 2027 et 2046) pour le musée. " +
        "En DEUX appels : le premier (sans `confirmer`) renvoie un aperçu et un jeton_confirmation, rien n'est publié ; " +
        "montrez l'aperçu à l'utilisateur et ne faites le second appel (confirmer=true + jeton_confirmation, mêmes pseudo/annee/texte) " +
        "QUE s'il accepte explicitement. Le souvenir est ensuite relu par l'équipe avant d'être visible.",
      inputSchema: SouvenirInput,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    async (args, extra) =>
      proteger(async () => {
        // le jeton est lié au texte exact, pas à l'IP (Claude.ai et ChatGPT appellent depuis plusieurs IP)
        const client = "souvenir";
        const quota = clientDe(extra.authInfo);
        const pseudo = nettoyerTexte(args.pseudo);
        const texte = nettoyerTexte(args.texte);
        if (pseudo.length < 2 || texte.length < 10) throw new ErreurMusee("Pseudo ou texte trop court après nettoyage (les liens et balises sont retirés).");
        const contenu = JSON.stringify([pseudo, args.annee, texte]);

        if (!args.confirmer) {
          limiter(extra.authInfo, "souvenir-apercu", 10);
          return ok(
            { apercu: { pseudo, annee: args.annee, texte }, jeton_confirmation: creerJetonConfirmation(client, contenu), expire_dans_minutes: 5 },
            "Rien n'est encore publié. Montrez cet aperçu à l'utilisateur et demandez-lui s'il confirme.",
          );
        }
        if (!args.jeton_confirmation || !verifierJetonConfirmation(client, contenu, args.jeton_confirmation)) {
          throw new ErreurMusee("Jeton de confirmation absent, expiré ou ne correspondant pas à ce texte. Refaites un premier appel sans `confirmer`.");
        }
        if (!autoriser(`souvenir:${quota}`, 10, 60 * 60_000)) throw new ErreurMusee("Maximum 10 souvenirs par heure depuis cette adresse. Merci pour votre enthousiasme !");
        const motifs = detecterInjection(`${pseudo} ${texte}`);
        const id = codeAleatoire(10);
        await souvenirs.modifier((s) => {
          s.push({ id, pseudo, annee: args.annee, texte, statut: motifs.length ? "quarantaine" : "en_attente", motifs_suspects: motifs, depose_par: quota, depose_le: new Date().toISOString() });
        });
        return ok({ id, statut: "en_attente_de_moderation" }, "Souvenir reçu ! Il apparaîtra après relecture par l'équipe du musée.");
      }),
  );
}
