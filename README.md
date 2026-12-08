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
- [ ] CI pipeline → Docker Hub
- [ ] Kubernetes: MongoDB StatefulSet + Secret/ConfigMap
- [ ] Kubernetes: Deployments, Services, Ingress
- [ ] Demo in its own namespace
