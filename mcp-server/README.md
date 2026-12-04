# 🏛️ Musée Temporel — Serveur MCP

> Défi Cyberg **« IA qu'à demander »** · Nuit de l'Info 2026 · Équipe Ctrl Zzz

Ce serveur permet à une IA (Claude, ChatGPT, Cursor, Copilot, un modèle local…) d'**utiliser le Musée Temporel comme un vrai visiteur**. Elle peut :

- découvrir les salles et les œuvres ;
- **guider le grand écran en direct** : la caméra 3D du hall se déplace jusqu'au tableau, la salle s'ouvre, et le commentaire de l'IA s'affiche en sous-titre ;
- créer une visite guidée à partager ;
- déposer un « souvenir du futur ».

**Aucune clé n'est nécessaire** pour les visiteurs : la lecture et la balade sont publiques, comme le site.

---

## 🔌 Brancher votre IA

| Adresse | Pour qui |
|---|---|
| `https://<site>/mcp` | **Par défaut.** Un tool par fonction. Idéal pour Claude Code, Cursor, OpenCode, qui font déjà leur propre code mode. |
| `https://<site>/mcp/code` | **Code mode.** L'IA écrit un petit script qui récupère plusieurs infos **en un seul appel** ; seul le résultat revient dans son contexte. Pour Claude.ai, Claude Desktop, ChatGPT ou les modèles locaux. |

N'activez qu'une des deux adresses sur un même client.

- **Claude Code** : `claude mcp add --transport http musee https://<site>/mcp`
- **Claude.ai / Claude Desktop** : *Paramètres → Connecteurs → Ajouter un connecteur personnalisé*, URL `https://<site>/mcp/code`
- **ChatGPT** : *Paramètres → Applications et connecteurs → Mode développeur → Créer*, URL `https://<site>/mcp/code`, sans authentification
- Les connecteurs personnalisés de Claude.ai et le mode développeur de ChatGPT dépendent de l'abonnement, et demandent une URL publique en **HTTPS**
- **Cursor** (`.cursor/mcp.json`) : `{ "mcpServers": { "musee": { "url": "https://<site>/mcp" } } }`
- **VS Code** (`.vscode/mcp.json`) : `{ "servers": { "musee": { "type": "http", "url": "https://<site>/mcp" } } }`
- **Tester sans IA** : `npx @modelcontextprotocol/inspector`, transport « Streamable HTTP »

### Faire guider le grand écran

1. Ouvrez le musée (Chatpristi présente le musée ; bouton « Passer » pour aller plus vite), puis cliquez sur le bouton **🤖 « Connecter mon IA »** du bandeau en bas.
2. Un code de 6 caractères s'affiche dans le bandeau.
3. Demandez à votre IA : *« Fais-moi visiter le musée, le code de l'écran est K7P2QX. »*

Pratique pour une personne qui a du mal à utiliser la souris ou la 3D : elle peut visiter tout le musée à la voix ou au clavier, à travers son assistant IA.

---

## 🧰 Les tools

| Tool | Type | Ce qu'il fait |
|---|---|---|
| `lister_salles` | lecture | Les salles, leurs œuvres (réel ou imaginé) et les thèmes disponibles. À appeler en premier |
| `rechercher_oeuvres` | lecture | Recherche par mots-clés, thème, salle, années, réel ou fiction. Avec `tri=chronologique`, sert de frise |
| `consulter_oeuvres` | lecture | Les fiches complètes de 1 à 10 œuvres en un seul appel |
| `lire_souvenirs_du_futur` | lecture | Les prédictions des visiteurs, relues par l'équipe et balisées comme des données |
| `guider_ecran` | **action** | Déplace la caméra du hall jusqu'au tableau, ouvre la salle et affiche le commentaire en direct |
| `creer_visite_guidee` | **action** | Renvoie un lien `#visite=…` signé, qui fait visiter le musée étape par étape. Rien n'est stocké |
| `deposer_souvenir_du_futur` | **action** | Propose un souvenir en **deux temps** (aperçu, puis confirmation de l'humain), avant relecture par l'équipe |
| `explorer_musee` | code mode | Uniquement sur `/mcp/code`. Exécute `async () => { … }` dans un bac à sable avec l'objet `musee` (lecture seule) |

En plus : la ressource `musee://oeuvres/{id}` (fiche en Markdown) et le prompt `visite_guidee`. Pour les IA sans MCP, le contenu du musée est aussi disponible en texte : `/llms.txt`, `/llms-full.txt` et `/oeuvres/<id>.md`.

---

## 🔐 Sécurité

| Risque | Protection |
|---|---|
| Une IA casse quelque chose | Aucun tool ne supprime ni ne modifie le contenu. La seule écriture est un souvenir, qui passe en modération |
| Entrées malveillantes | Chaque paramètre est validé par **Zod** en mode strict (champs inconnus refusés, années bornées, longueurs maximales). Les ids d'œuvres sont pris dans une **liste fermée** |
| Action sans accord de l'humain | Le souvenir se dépose en deux temps, avec un jeton **HMAC** lié au texte exact, valable 5 min et **utilisable une seule fois**. Il est ensuite relu par l'équipe avant publication : c'est la vraie barrière, car la confirmation repose sur l'IA |
| Injection de prompt | Les textes des visiteurs sont nettoyés (balises, liens, caractères invisibles). Un filtre (FR/EN, chiffres déguisés compris) envoie les textes suspects en **quarantaine** ; ils ne sont **jamais** renvoyés aux IA, même validés par erreur. Tout est balisé `<contenu_visiteur>`. Le filtre n'est pas infaillible : la relecture humaine reste obligatoire |
| Fausse visite au nom du musée | Les liens de visite sont **signés** (impossible de les modifier). À la création, un titre ou un commentaire qui ressemble à une arnaque (paiement, lien, instructions) est refusé, et le site affiche toujours « Guide IA : » devant les commentaires |
| Prendre la main sur un écran à distance | Il faut le code **affiché sur l'écran**. Une clé secrète empêche de reprendre un code, l'IA est limitée à une étape toutes les 1,5 s, et chaque IP ne peut ouvrir que 3 écrans (pas de saturation) |
| Code exécuté par l'IA | Bac à sable **QuickJS (WebAssembly)** : pas de réseau, pas de fichiers, pas de secrets. Limites : 1,5 s, 32 Mo, 50 appels, 4 Ko de code |
| Abus | Limites de requêtes par IP. Protection contre le DNS rebinding. Le serveur n'écoute que sur 127.0.0.1, derrière nginx en HTTPS |
| XSS | Tout texte venant de l'IA est affiché avec `textContent` |
| Authentification | Un **token admin** protège la modération (`/admin`) |

Le protocole MCP 2026-07-28 rend les serveurs sans état. C'est déjà notre fonctionnement : l'état passe par des identifiants fabriqués par le serveur, ici le code d'écran, le lien signé et le jeton de confirmation.

---

## 🏗️ Comment c'est branché sur le site

- **Données** : `mcp-server/data/oeuvres.json` et `expositions.json`. Les modifications sont prises en compte en moins d'une minute.
  ⚠ Si vous changez le texte d'une salle, mettez aussi ce fichier à jour.
- **Hall 3D** : `js/musee-ia.js` (le bouton, le code, les sous-titres, les visites) s'appuie sur `window.musee3D`, exposé à la fin de `js/main.js` (`allerVers`, `ouvrir`, `ouvrirSalle`, `fermer`).
- **Si le serveur MCP est arrêté**, le musée fonctionne normalement.

## 🚀 Déploiement

- **Automatique** : à chaque push sur `main`, GitHub Actions compile et teste le MCP, l'envoie avec le site, puis le redémarre.
- **Installation initiale sur le serveur** (Node, service systemd, nginx) : voir [`deploy/INSTALL.md`](deploy/INSTALL.md).

## 💻 En local

```bash
cd mcp-server
cp .env.example .env      # SERVE_SITE_DIR=..  pour servir aussi le site
npm install
npm run dev               # http://localhost:3000/index.html et http://localhost:3000/mcp
npm test                  # tests unitaires
npx tsx scripts/smoke.ts http://localhost:3000 <ADMIN_TOKEN>   # vérifications de bout en bout
```

## 📁 Structure

```
mcp-server/
├── src/index.ts         routes : /mcp, /mcp/code, /live, /api, /admin, /llms.txt
├── src/tools/           tools de lecture et d'action
├── src/codemode/        explorer_musee et son bac à sable QuickJS
├── src/live.ts          écrans guidés (WebSocket)
├── src/core/            données, recherche, schémas, signature, nettoyage, stockage
├── data/                contenu des salles (source pour les IA)
├── deploy/              service systemd, config nginx, procédure d'installation
├── scripts/smoke.ts     vérifications de bout en bout
└── test/                tests unitaires
```
