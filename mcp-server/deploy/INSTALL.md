# Installer le serveur MCP sur le serveur (une seule fois)

Le site est déjà déployé par GitHub Actions (`rsync` vers `DEPLOY_PATH`).
Depuis la branche qui ajoute le MCP, le workflow **compile aussi le MCP** et l'envoie dans `DEPLOY_PATH/mcp-server/`,
puis **redémarre le service** `musee-mcp` s'il est installé. Il reste à faire, une fois, sur le serveur :

## 0. Prérequis

| Quoi | Vérifier | Pourquoi |
|---|---|---|
| Node.js ≥ 22 | `node -v` | exécuter le serveur MCP (aucune compilation sur le serveur) |
| nginx qui sert déjà le site **en HTTPS** | `sudo nginx -t` | HTTPS obligatoire pour Claude.ai, Claude Desktop et ChatGPT |
| systemd (utilisateur) | `systemctl --user status` | garder le MCP allumé et le redémarrer à chaque déploiement |
| Le port 3000 libre en local | `ss -ltn \| grep 3000` | le MCP n'écoute **que** sur 127.0.0.1:3000, nginx fait le relais |

Dans la suite, remplacer `musee.example.org` par le domaine du site et `/var/www/musee` par la valeur du secret `DEPLOY_PATH`.
Toutes les commandes se font avec l'utilisateur `SSH_USER` du déploiement.

## 1. Configuration (hors du dossier déployé, sinon `rsync --delete` l'effacerait)

```bash
mkdir -p ~/.config/systemd/user ~/.local/share/musee-mcp
cat > ~/.config/musee-mcp.env <<EOT
PORT=3000
HOST=127.0.0.1
ALLOWED_HOSTS=musee.example.org,localhost,127.0.0.1
SITE_URL=https://musee.example.org
SITE_ORIGINS=https://musee.example.org
TRUST_PROXY=1
ADMIN_TOKEN=$(openssl rand -hex 24)
CONFIRM_SECRET=$(openssl rand -hex 32)
STORAGE_DIR=$HOME/.local/share/musee-mcp
EOT
chmod 600 ~/.config/musee-mcp.env
grep ADMIN_TOKEN ~/.config/musee-mcp.env   # à garder pour la modération des souvenirs
```

## 2. Service systemd (après un premier déploiement contenant `mcp-server/`)

```bash
which node   # si ce n'est pas /usr/bin/node ou /usr/local/bin/node (ex. nvm), remplacer
             # « /usr/bin/env node » par ce chemin absolu dans le fichier .service ci-dessous
sed 's#__DEPLOY_PATH__#/var/www/musee#' /var/www/musee/mcp-server/deploy/musee-mcp.service \
  > ~/.config/systemd/user/musee-mcp.service
sudo loginctl enable-linger "$USER"      # le service tourne même sans session ouverte
systemctl --user daemon-reload
systemctl --user enable --now musee-mcp
curl -s http://127.0.0.1:3000/health     # → {"ok":true,...,"oeuvres":6,"salles":6}
journalctl --user -u musee-mcp -n 20     # en cas de souci
```

## 3. nginx

Copier le contenu de `mcp-server/deploy/nginx-musee.conf` **dans le bloc `server { … }` HTTPS du site**, puis :

```bash
sudo nginx -t && sudo systemctl reload nginx
curl -s https://musee.example.org/health
curl -s -o /dev/null -w "%{http_code}\n" https://musee.example.org/mcp-server/package.json   # → 404
```

## 4. Vérifier de bout en bout

Depuis un PC avec le dépôt :

```bash
cd mcp-server && npm ci
npx tsx scripts/smoke.ts https://musee.example.org   # SANS le token admin : les souvenirs de test restent non publiés
npx @modelcontextprotocol/inspector                                   # URL : https://musee.example.org/mcp
```

Puis brancher une vraie IA (voir le README) et cliquer « Laisser une IA me guider » dans le hall.

## Exploitation

| Action | Commande |
|---|---|
| Logs | `journalctl --user -u musee-mcp -f` |
| Redémarrer | `systemctl --user restart musee-mcp` (fait automatiquement à chaque déploiement) |
| Souvenirs à modérer | `curl -H "Authorization: Bearer $ADMIN_TOKEN" https://musee.example.org/admin/souvenirs?statut=en_attente` |
| Valider / rejeter | `curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" https://musee.example.org/admin/souvenirs/<id>/valider` (ou `/rejeter`) |
| Sauvegarde | copier `~/.local/share/musee-mcp/` |

> Site servi dans un sous-dossier (ex. `https://exemple.org/musee/`) ? Adapter `SITE_URL`, préfixer les `location` nginx,
> et ajouter dans `index.html` : `<meta name="musee-mcp" content="https://exemple.org/musee">`.
