# Le Musée Temporel (2006–2046)

Un musée virtuel réalisé par Ctrl Zzz pour la Nuit de l’Info 2026.

## Structure du projet

- `index.html` est le point d’entrée. Il contient les liens vers les cinq salles.
- `salles/` contient une page HTML par salle, ses styles, ses interactions JavaScript et ses médias.
- `css/galerie.css` regroupe le décor commun à AI Room, Blob Room, Fusion Room et Toaster Room. Chaque salle charge ensuite son propre CSS.

Le site se déploie sur un hébergement statique, sans dépendance à installer ni étape de compilation.

## Lancer le musée en local

Depuis la racine du dépôt, lancez le serveur, puis ouvrez `http://localhost:8000`.

```sh
python3 -m http.server 8000
```

## Ajouter une salle ou un défi

Créez un dossier dans `salles/` ou `defis/`, placez-y un fichier `index.html` et ajoutez un lien vers cette page dans la navigation de l’accueil. Gardez les chemins relatifs pour que le site fonctionne aussi lorsqu’il est hébergé dans un sous-dossier. Compressez les médias et visez moins de 500 Ko par image.
