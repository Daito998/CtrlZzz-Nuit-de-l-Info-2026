/**
 * Guide en direct : la page du musée ouvre un WebSocket sur /live et reçoit un code d'écran (6 caractères)
 * qu'elle affiche. L'IA envoie ce code avec guider_ecran : l'écran change de salle et affiche le commentaire.
 *
 * Le site est fait de pages séparées : à chaque changement de salle, la page se recharge et se reconnecte
 * avec le même code + une clé secrète connue d'elle seule (on ne peut donc pas « voler » un code affiché).
 * Le code reste réservé 2 min sans connexion ; la dernière commande reçue pendant le trajet est livrée à l'arrivée.
 */
import { randomBytes, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, Server } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import { config } from "./config.js";
import { CODE_ECRAN } from "./core/schemas.js";
import { codeAleatoire } from "./core/store.js";
import { autoriser } from "./core/ratelimit.js";

interface Ecran {
  cle: string;
  ws: WebSocket | null;
  ip: string;
  enAttente: string | null;
  expire: number;
}

const ecrans = new Map<string, Ecran>();
const MAX_ECRANS = 500;
const MAX_ECRANS_PAR_IP = 3;       // un hall, un vidéoprojecteur, un téléphone : largement assez
const NOUVEAUX_CODES_PAR_MIN = 10; // par IP
const RESERVATION_MS = 2 * 60_000;

export interface CommandeEcran {
  type: "aller_a";
  oeuvre: { id: string; titre: string; annee: number; url: string };
  commentaire?: string;
}

function egal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function refuser(socket: import("node:stream").Duplex, statut: string) {
  socket.write(`HTTP/1.1 ${statut}\r\n\r\n`);
  socket.destroy();
}

export function brancherLive(serveur: Server) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 });

  serveur.on("upgrade", (req: IncomingMessage, socket, head) => {
    const url = new URL(req.url ?? "/", "http://x");
    if (url.pathname !== "/live") return socket.destroy();
    const origine = req.headers.origin ?? "";
    if (config.siteOrigins.length && !config.siteOrigins.includes(origine)) return refuser(socket, "403 Forbidden");

    // IP réelle derrière nginx (X-Forwarded-For posé par le proxy), sinon l'IP de la connexion
    const ip = (config.trustProxy ? String(req.headers["x-forwarded-for"] ?? "").split(",").pop()?.trim() : "") || req.socket.remoteAddress || "?";
    const code = url.searchParams.get("code") ?? "";
    const cle = url.searchParams.get("cle") ?? "";
    let ecran: Ecran | undefined;
    let codeFinal: string;

    if (CODE_ECRAN.test(code) && (ecran = ecrans.get(code)) && egal(ecran.cle, cle) && Date.now() < ecran.expire) {
      codeFinal = code; // reconnexion après changement de page
    } else {
      if (ecrans.size >= MAX_ECRANS) return refuser(socket, "503 Service Unavailable");
      if (!autoriser(`live:${ip}`, NOUVEAUX_CODES_PAR_MIN)) return refuser(socket, "429 Too Many Requests");
      let parIp = 0;
      for (const e of ecrans.values()) if (e.ip === ip && e.ws) parIp++; // écrans ouverts en même temps
      if (parIp >= MAX_ECRANS_PAR_IP) return refuser(socket, "429 Too Many Requests");
      do codeFinal = codeAleatoire(6); while (ecrans.has(codeFinal));
      ecran = { cle: randomBytes(16).toString("base64url"), ws: null, ip, enAttente: null, expire: 0 };
      ecrans.set(codeFinal, ecran);
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      const e = ecran!;
      e.ws?.close(); // un seul onglet par code
      e.ws = ws;
      e.expire = Number.MAX_SAFE_INTEGER;
      ws.send(JSON.stringify({ type: "code", code: codeFinal, cle: e.cle }));
      if (e.enAttente) {
        ws.send(e.enAttente);
        e.enAttente = null;
      }
      const ping = setInterval(() => ws.ping(), 30_000);
      ws.on("close", () => {
        clearInterval(ping);
        if (e.ws === ws) {
          e.ws = null;
          e.expire = Date.now() + RESERVATION_MS;
        }
      });
      ws.on("message", () => {}); // l'écran n'envoie rien d'utile
    });
  });

  setInterval(() => {
    for (const [code, e] of ecrans) if (!e.ws && Date.now() > e.expire) ecrans.delete(code);
  }, 30_000).unref();
}

/** "envoye" : l'écran l'a reçue ; "en_route" : l'écran change de page, livrée à l'arrivée ; "inconnu" : aucun écran. */
export function envoyerCommande(code: string, cmd: CommandeEcran): "envoye" | "en_route" | "inconnu" {
  const e = ecrans.get(code);
  if (!e || (!e.ws && Date.now() > e.expire)) return "inconnu";
  const msg = JSON.stringify(cmd);
  if (e.ws && e.ws.readyState === e.ws.OPEN) {
    e.ws.send(msg);
    return "envoye";
  }
  e.enAttente = msg;
  return "en_route";
}
