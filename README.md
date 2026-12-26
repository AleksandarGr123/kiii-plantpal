# PlantPal 🌱

A houseplant watering tracker. Add your plants and how often they need water, and PlantPal shows which
ones are thirsty today. Built as the project for the course **Континуирана интеграција и испорака (КИИИ)**.

## Architecture

```
Browser ──► frontend (HTML/JS) ──► backend (Node.js + Express, :5001) ──► MongoDB (:27017)
```

### API

| Method | Path | What it does |
|--------|------|--------------|
| GET | `/api/health` | 200 if the DB is connected, 503 if not |
| GET | `/api/plants` | List plants (soonest watering first) |
| POST | `/api/plants` | Add a plant `{name, species?, location?, waterEveryDays}` |
| POST | `/api/plants/:id/water` | Mark as watered now |
| DELETE | `/api/plants/:id` | Remove a plant |

## Run with Docker Compose

```bash
cp .env.example .env     # then set a real MONGO_PASSWORD
docker compose up -d --build
```

Open http://localhost:8080. Stop with `docker compose down` (data is kept in the `mongo-data` volume; `down -v` deletes it).

## CI (GitHub Actions)

On every push and pull request to `main`, [.github/workflows/ci.yml](.github/workflows/ci.yml) starts the whole stack with
Docker Compose and runs [scripts/smoke-test.sh](scripts/smoke-test.sh) against it. On pushes to `main`, if the test
passes, both images are pushed to Docker Hub as `<user>/plantpal-backend` and `<user>/plantpal-frontend`, tagged with
the short commit SHA and `latest`.

Required repository secrets: `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`.

## Kubernetes

Manifests are in [k8s/](k8s/) and everything runs in the `plantpal` namespace. Local cluster with k3d:

```bash
k3d cluster create plantpal --agents 1 -p "8081:80@loadbalancer"

# create the real secret from the template, with random passwords
sed -e "s/change-me-root/$(openssl rand -hex 16)/" -e "s/change-me-app/$(openssl rand -hex 16)/" \
  k8s/mongodb-secret.example.yaml > k8s/mongodb-secret.yaml

kubectl apply -k k8s/
kubectl -n plantpal get pods -w

echo '127.0.0.1 plantpal.local' | sudo tee -a /etc/hosts
```

Open http://plantpal.local:8081. The Ingress sends `/api` to the backend Service and everything else to the frontend Service.

To deploy a new version, set `newTag` in [k8s/kustomization.yaml](k8s/kustomization.yaml) to the short commit SHA of
the pushed images and run `kubectl apply -k k8s/` again.

Use `-k`, not `-f`: the folder also contains the secret template. Real secrets (`k8s/*-secret.yaml`) are gitignored.
Create the secret only once: MongoDB reads the passwords only when its volume is empty.

## Run locally without Docker

Needs Node.js and a MongoDB running on `localhost:27017`.

```bash
cd backend
npm install
npm start            # API on http://localhost:5001
```

In a second terminal, serve the frontend:

```bash
cd frontend
python -m http.server 8080
```

Open http://localhost:8080

Configuration (environment variables): `PORT` (default `5001`) and `MONGO_URI` (default `mongodb://localhost:27017/plantpal`).

## Progress

- [x] App (frontend, backend, MongoDB)
- [x] Public git repository
- [x] Dockerfiles
- [x] Docker Compose
- [x] CI pipeline → Docker Hub
- [x] Kubernetes: MongoDB StatefulSet + Secret/ConfigMap
- [x] Kubernetes: Deployments, Services, Ingress
- [x] Demo in its own namespace
