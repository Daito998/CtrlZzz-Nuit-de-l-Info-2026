# CtrlZzz-Nuit-de-l-Info-

# 🏛️ Le Musée Temporel (2006 – 2046) | Nuit de l'Info 2026

Bienvenue sur le dépôt central de notre projet pour la **Nuit de l'Info 2026** !

## 🎯 Le concept
Nous construisons un **musée virtuel interactif en 3D** retraçant les événements majeurs des **20 dernières années (2006–2026)** et imaginant ceux des **20 prochaines années (2026–2046)**.
- **Le Hub Central (3D) :** Une galerie d'art navigable sur un chemin prédéfini au scroll/clic.
- **Les Salles & Défis :** Chaque tableau ou portail de la galerie permet d'« entrer » dans une exposition dédiée ou dans l'un de nos **défis annexes**.

---

## 🏗️ Architecture du projet (À lire impérativement)

Pour éviter les conflits Git et permettre à chacun d'utiliser les technologies qu'il maîtrise sans casser le code des autres, **le musée fonctionne comme un conteneur (via des modales / iframes)**.

```text
/
├── index.html                  # Hub 3D principal (Équipe noyau uniquement)
├── css/                        # Styles de l'interface du hub 3D
├── js/                         # Moteur Three.js, caméra et chargement des salles
├── assets/
│   └── gallery.glb             # Modèle 3D unique et optimisé (< 10 Mo)
├── data/
│   └── expositions.json        # Fichier central qui relie les tableaux aux salles/défis
├── salles/                     # Vos pages d'expositions temporelles (1 dossier = 1 salle)
│   ├── 2006-2016/
│   │   ├── index.html
│   │   └── style.css
│   └── 2026-2036/
│       └── ...
└── defis/                      # Vos défis annexes (1 dossier = 1 défi)
    ├── nom-du-defi-1/
    │   └── index.html
    └── nom-du-defi-2/
        └── ...
```

---

## 📜 Les 5 règles d'or (Contrat technique)

Le site sera hébergé en continu pendant plusieurs mois **sans serveur backend à maintenir**. Pour que tout fonctionne en ligne :

1. **100 % Statique obligatoire :** Aucun serveur Node/PHP/Python ni base de données externe qui risque de s'éteindre. Utilisez uniquement HTML, CSS, JS, des fichiers `.json` ou le `localStorage`.
2. **Restez dans votre dossier :** Ne modifiez **jamais** `index.html`, `js/` ou `css/` à la racine sans prévenir l'équipe centrale. Codez exclusivement dans `/salles/votre-dossier/` ou `/defis/votre-defi/`.
3. **Frameworks (React, Vue, Svelte...) autorisés si compilés :** Si vous utilisez un framework, configurez les chemins en relatif (`base: './'` dans `vite.config.js`), lancez `npm run build`, et **ne pushez que le contenu compilé (`dist/`)** dans votre dossier `/defis/votre-defi/`.
4. **Chemins relatifs uniquement :** Écrivez `./image.png` ou `assets/photo.jpg`. N'utilisez jamais de chemin commençant par `/` (ex: `/assets/...`) ni de chemin local (`C:\...`).
5. **Poids plume :** Compressez vos images (WebP ou JPEG, max 500 Ko par image) pour éviter de faire ramer le navigateur des visiteurs.

---

## 🔌 Comment brancher votre salle ou défi au musée ?

Une fois votre page fonctionnelle dans `/salles/votre-dossier/index.html` ou `/defis/votre-defi/index.html` :

1. Ouvrez `data/expositions.json`.
2. Ajoutez ou complétez votre bloc en suivant ce modèle :

```json
{
  "id": "tableau-01",
  "type": "salle",
  "periode": "2006 - 2016",
  "titre": "L'avènement du smartphone et des réseaux",
  "description": "Retour sur une décennie qui a redéfini nos interactions.",
  "url": "./salles/2006-2016/index.html",
  "auteur": "Prénom / Équipe"
}
```
*(Pour un défi annexe, mettez `"type": "defi"` et `"url": "./defis/nom-du-defi/index.html"`).*

---

## 💻 Lancer le projet en local

⚠️ **Attention :** Ne double-cliquez pas directement sur `index.html` (le navigateur bloquera le chargement du modèle 3D `.glb` et du fichier `.json` pour des raisons de sécurité CORS).

Lancez un petit serveur local à la racine du projet :
- **Avec VS Code :** Clic droit sur `index.html` > *Open with Live Server*.
- **Avec Python :** `python3 -m http.server 8000` puis ouvrez `http://localhost:8000`.
- **Avec Node :** `npx serve .`

---

## 🌿 Workflow Git (Anti-conflits)

1. Créez toujours votre branche depuis `main` : `git checkout -b feat/salle-2006` ou `git checkout -b feat/defi-green-it`.
2. Faites des commits réguliers dans votre propre dossier.
3. Avant de merger sur `main`, faites un `git pull origin main` et testez que votre page s'affiche bien dans l'iframe du musée.