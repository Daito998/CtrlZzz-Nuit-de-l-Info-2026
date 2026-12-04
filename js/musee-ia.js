/**
 * musee-ia.js — le « guide IA » du hall 3D (serveur MCP du musée).
 *
 * - Bouton 🤖 dans le bandeau du bas : ouvre une connexion /live et affiche un code d'écran.
 *   Une IA (tool MCP guider_ecran) déplace alors la caméra jusqu'au tableau, ouvre la salle
 *   et affiche son commentaire en sous-titre.
 * - Lien #visite=… (tool creer_visite_guidee) : visite guidée étape par étape, signature vérifiée par le serveur.
 * - Si le serveur MCP est indisponible, le musée fonctionne normalement (le bouton affiche simplement un message).
 * Tout texte venant de l'IA est affiché avec textContent, jamais innerHTML.
 *
 * Adresse du serveur MCP : même origine que le site (reverse proxy), ou <meta name="musee-mcp" content="https://...">.
 */
const SERVEUR = (document.querySelector('meta[name="musee-mcp"]')?.content || location.origin).replace(/\/$/, '');
const CLE_ECRAN = 'musee-ia:ecran';
const DELAI_OUVERTURE = 1600; // ms : le temps que la caméra arrive devant le tableau

const lire = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
const ecrire = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- interface ---------- */
const style = document.createElement('style');
style.textContent = `
#hud .mia-separateur{align-self:stretch;width:1px;background:rgba(255,255,255,.15)}
#hud .mia-bouton{padding:10px 14px;font-size:1.1rem;line-height:1}
#hud .mia-bouton[aria-pressed="true"]{background:#3b82f6}
#hud .mia-bouton:focus-visible{outline:2px solid #93c5fd;outline-offset:2px}
.mia-code{font:700 1rem ui-monospace,monospace;letter-spacing:.12em;color:#fff;white-space:nowrap}
.mia-code small{display:block;font:500 .7rem system-ui,sans-serif;letter-spacing:0;color:#93c5fd}
.mia-sous-titre{position:fixed;left:50%;bottom:6.5rem;transform:translateX(-50%);z-index:150;max-width:min(46rem,90vw);
  padding:.8em 1.2em;background:#000d;color:#fff;font:1.1rem/1.45 system-ui,sans-serif;border-radius:.6em;text-align:center}
.mia-sous-titre b{display:block;color:#f3e6b5;font-size:.85rem;margin-bottom:.2em}
.mia-sous-titre button{margin:.6em .3em 0;font:600 .9rem system-ui,sans-serif;padding:.4em .9em;border-radius:.4em;border:0;cursor:pointer;background:#f3e6b5;color:#14110b}
[hidden]{display:none!important}`;
document.head.append(style);

// bouton discret intégré au bandeau du bas (même style que Précédent / Suivant)
const LIBELLE_OFF = 'Connecter mon IA : afficher un code pour qu’une IA guide la visite';
const LIBELLE_ON = 'Déconnecter l’IA';
const bouton = Object.assign(document.createElement('button'), { className: 'secondary mia-bouton', type: 'button', textContent: '🤖' });
bouton.setAttribute('aria-label', LIBELLE_OFF);
bouton.setAttribute('aria-pressed', 'false');
bouton.title = 'Connecter mon IA (MCP)';
const badge = Object.assign(document.createElement('div'), { className: 'mia-code', hidden: true });
badge.setAttribute('aria-live', 'polite');
const separateur = Object.assign(document.createElement('div'), { className: 'mia-separateur' });
separateur.setAttribute('aria-hidden', 'true');
const sousTitre = Object.assign(document.createElement('div'), { className: 'mia-sous-titre', hidden: true });
sousTitre.setAttribute('role', 'status');
sousTitre.setAttribute('aria-live', 'polite');
const hud = document.getElementById('hud');
if (hud) hud.append(separateur, badge, bouton);
else document.body.append(badge, bouton); // page sans bandeau : rare, on reste fonctionnel
document.body.append(sousTitre);
// le hall 3D écoute les clics sur toute la fenêtre (tableaux cliquables) : nos boutons ne doivent pas les déclencher
for (const el of [bouton, badge, sousTitre]) el.addEventListener('click', (e) => e.stopPropagation());

function afficher(titre, texte, boutons = []) {
  sousTitre.replaceChildren();
  if (!titre && !texte) { sousTitre.hidden = true; return; }
  if (titre) sousTitre.append(Object.assign(document.createElement('b'), { textContent: titre }));
  if (texte) sousTitre.append(document.createTextNode(`Guide IA : ${texte}`)); // toujours signalé comme écrit par une IA
  if (boutons.length) {
    const ligne = document.createElement('div');
    for (const [label, action] of boutons) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      b.addEventListener('click', action);
      ligne.append(b);
    }
    sousTitre.append(ligne);
  }
  sousTitre.hidden = false;
}

/** Emmène le musée vers une salle : caméra jusqu'au tableau, puis ouverture de la salle. */
let jeton = 0;
async function emmenerVers(url, titre, commentaire) {
  const moi = ++jeton;
  afficher(titre, commentaire || '');
  const m = window.musee3D;
  if (!m) return; // hall 3D pas encore prêt : on se contente du sous-titre
  const etape = m.allerVers(url);
  if (!etape) return m.ouvrirSalle(url, titre); // salle sans tableau dans la galerie : ouverture directe
  await attendre(DELAI_OUVERTURE);
  if (moi === jeton) m.ouvrir(etape); // une commande plus récente a pu arriver entre-temps
}

/* ---------- guide en direct ---------- */
let ws = null;
function connecter() {
  const ecran = lire(CLE_ECRAN);
  const url = new URL(`${SERVEUR.replace(/^http/, 'ws')}/live`);
  if (ecran?.code && ecran?.cle) { url.searchParams.set('code', ecran.code); url.searchParams.set('cle', ecran.cle); }
  ws = new WebSocket(url);
  ws.onerror = () => afficher('Guide IA', 'Le guide IA est indisponible pour le moment, mais le musée reste ouvert !');
  ws.onmessage = (ev) => {
    let msg; try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.type === 'code' && /^[A-HJ-NP-Z2-9]{6}$/.test(msg.code)) {
      ecrire(CLE_ECRAN, { code: msg.code, cle: msg.cle });
      badge.replaceChildren(Object.assign(document.createElement('small'), { textContent: 'Code pour votre IA :' }), document.createTextNode(` ${msg.code}`));
      badge.dataset.code = msg.code;
      badge.hidden = false;
      bouton.setAttribute('aria-pressed', 'true');
      bouton.setAttribute('aria-label', `${LIBELLE_ON} (code ${msg.code})`);
      bouton.title = LIBELLE_ON;
    }
    if (msg.type === 'aller_a' && msg.oeuvre && typeof msg.oeuvre.url === 'string') {
      if (new URL(msg.oeuvre.url, location.href).origin !== location.origin) return; // jamais vers un autre site
      emmenerVers(msg.oeuvre.url, `${msg.oeuvre.titre} (${msg.oeuvre.annee})`, msg.commentaire);
    }
  };
  ws.onclose = () => { ws = null; };
}
function arreter() {
  ecrire(CLE_ECRAN, null);
  ws?.close();
  badge.hidden = true;
  bouton.setAttribute('aria-pressed', 'false');
  bouton.setAttribute('aria-label', LIBELLE_OFF);
  bouton.title = 'Connecter mon IA (MCP)';
  afficher('', '');
}
bouton.addEventListener('click', () => (lire(CLE_ECRAN) ? arreter() : connecter()));
if (lire(CLE_ECRAN)) connecter(); // après un rechargement, on garde le même code

/* ---------- visite guidée (#visite=…) ---------- */
async function demarrerVisite(jetonVisite) {
  try {
    const res = await fetch(`${SERVEUR}/api/visite?v=${encodeURIComponent(jetonVisite)}`);
    if (!res.ok) return afficher('Visite guidée', 'Ce lien de visite est invalide.');
    const v = await res.json();
    // attendre que la 3D soit prête (l'introduction de Chatpristi peut aussi être en cours)
    while (!window.musee3D || document.querySelector('.cp-intro')) await attendre(300);
    etapeVisite(v, 0);
  } catch {
    afficher('Visite guidée', 'Le guide est indisponible pour le moment, mais le musée reste ouvert !');
  }
}
function etapeVisite(v, i) {
  const e = v.etapes[i];
  if (!e) { window.musee3D?.fermer(); return afficher(v.titre, 'Fin de la visite. Merci !', [['Fermer', () => afficher('', '')]]); }
  emmenerVers(e.url, `${v.titre} · étape ${i + 1}/${v.etapes.length} · ${e.titre} (${e.annee})`, e.commentaire);
  // les boutons de la visite remplacent le sous-titre simple
  afficher(`${v.titre} · étape ${i + 1}/${v.etapes.length} · ${e.titre} (${e.annee})`, e.commentaire || '', [
    [i + 1 < v.etapes.length ? 'Étape suivante' : 'Terminer', () => etapeVisite(v, i + 1)],
    ['Quitter la visite', () => { window.musee3D?.fermer(); afficher('', ''); }],
  ]);
}
const m = /[#&]visite=([A-Za-z0-9_.-]+)/.exec(location.hash);
if (m) { history.replaceState(null, '', location.pathname + location.search); demarrerVisite(m[1]); }
