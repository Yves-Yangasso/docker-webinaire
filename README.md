# Démos du webinaire Docker

Cinq démos autour d'une petite API Node.js. Toutes les commandes se lancent depuis ce dossier.

À faire avant le webinaire, pour ne pas attendre les téléchargements :

```bash
docker pull nginx
docker pull node:24
docker pull node:24-alpine
docker pull postgres:17-alpine
docker pull aquasec/trivy:0.70.0
```

## Démo 1 : Nginx (slide 5)

```bash
docker run -d --name web -p 8080:80 nginx
docker ps
docker logs web
docker exec -it web sh      # « exit » pour sortir
docker stop web
docker rm web
```

Ouvrir http://localhost:8080 : le serveur tourne sans rien installer. Après `docker rm`, le conteneur a disparu mais l'image reste (`docker images nginx`).

## Démo 2 : écrire un Dockerfile (slide 6)

Fichier : [Dockerfile](Dockerfile)

```bash
docker build -t monapp .
docker run --rm --name monapp -p 3000:3000 monapp
```

Ouvrir http://localhost:3000, et http://localhost:3000/docs pour tester l'API avec Swagger. Pour arrêter, dans un autre terminal : `docker stop monapp`.

## Démo 3 : cache et multi-stage (slide 7)

Fichiers : [Dockerfile.multistage](Dockerfile.multistage) et [.dockerignore](.dockerignore)

```bash
docker build -f Dockerfile.multistage -t monapp:multistage .
docker images monapp
docker run --rm monapp whoami
docker run --rm monapp:multistage whoami
```

- **Taille :** 1,64 Go avant, 246 Mo après (mesuré sur Mac ARM). L'essentiel du gain vient de l'image `alpine`.
- **Utilisateur :** `root` avant, `node` après.
- **Cache :** modifier le message dans `app/server.js`, puis relancer les deux builds. `npm ci` est réexécuté avec `Dockerfile`, mais reste `CACHED` avec `Dockerfile.multistage`.

## Démo 4 : Docker Compose (slide 8)

Fichier : [compose.yaml](compose.yaml)

```bash
docker compose up -d --build --wait
docker compose ps
curl http://localhost:3000      # le compteur de visites augmente
docker compose down
docker compose up -d --wait
curl http://localhost:3000      # il continue, grâce au volume
docker compose down -v          # supprime aussi les données
```

## Démo 5 : pipeline CI/CD et Trivy (slides 9 et 10)

Fichier : [.github/workflows/ci.yml](.github/workflows/ci.yml)

À chaque push sur `main`, quatre jobs : `build` construit l'image une seule fois, `test` et `scan` (Trivy) la vérifient en parallèle, puis `push` la publie sur GHCR avec le SHA du commit comme tag. Si `test` ou `scan` échoue, l'image n'est pas publiée.

Pour le lancer, créer un dépôt GitHub vide (utilisateur et dépôt en minuscules), puis :

```bash
git init -b main
git add .
git commit -m "Démos du webinaire Docker"
git remote add origin https://github.com/<utilisateur>/<depot>.git
git push -u origin main
```

Suivre l'exécution dans l'onglet **Actions** ; l'image apparaît ensuite dans **Packages**. Le déploiement n'est pas inclus, car il dépend de l'hébergeur.

Le même scan en local :

```bash
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy:0.70.0 image --severity HIGH,CRITICAL --ignore-unfixed monapp:multistage
```

Le premier scan télécharge la base de vulnérabilités : le lancer une fois avant le webinaire.
