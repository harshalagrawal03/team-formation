# Team Formation

Mobile-friendly web app to form teams using Hindi muhavare or Bollywood dialogue halves.

Same deploy shape as mafia: **Vite static UI** + **small Express API**.

## Run locally

```bash
npm install
npm run dev
```

- UI: [http://localhost:5174](http://localhost:5174)
- API: [http://127.0.0.1:3002/health](http://127.0.0.1:3002/health)

## Deploy

```bash
npm run build:deploy
```

Upload `team-formation-deploy.zip` to `~/korangle-holi/team-formation/` on EC2, then `./unzip-and-restart.sh`. See `deploy/INSTALL.md`.

App: https://holi.korangle.com/team-formation/

## How it works

1. **Game master** creates a game: expected players, number of teams, muhavare or movie dialogues.
2. Players join with the **room ID** on their phones — no names.
3. Each player gets either:
   - A **quote card**: first half of one quote + second half of another, or
   - A **leftover number** (assigned to arriving teams by the game master in person).
4. Refresh / reconnect on the same phone keeps the **same card** (device ID in localStorage).
# team-formation
