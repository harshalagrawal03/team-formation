# Team Formation — EC2 install (mafia-style: static web + small Express API)

## 1. Upload and unpack

```bash
mkdir -p ~/korangle-holi/team-formation
# scp team-formation-deploy.zip here
cd ~/korangle-holi/team-formation
chmod +x unzip-and-restart.sh
./unzip-and-restart.sh
```

## 2. Systemd (one-time)

If you already have a team-formation.service from the Next.js deploy, update
`WorkingDirectory` / `ExecStart` still point at this folder's `runserver.sh`
(which now starts `server/index.js`).

```bash
sudo tee /etc/systemd/system/team-formation.service >/dev/null <<'EOF'
[Unit]
Description=Team Formation API
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/korangle-holi/team-formation
Environment=NODE_ENV=production
Environment=PORT=3002
ExecStart=/home/ubuntu/korangle-holi/team-formation/runserver.sh
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now team-formation
```

## 3. Nginx (one-time / update)

Replace any previous Next.js proxy for `/team-formation` with the static + API
snippet in `nginx-team-formation.conf`.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

App: `https://holi.korangle.com/team-formation/`

## 4. Later deploys

```bash
./unzip-and-restart.sh
```

## 5. Verify

```bash
du -sh ~/korangle-holi/team-formation
curl -s http://127.0.0.1:3002/health
curl -I https://holi.korangle.com/team-formation/
```

Notes:

- Port `3002` (mafia uses `3001`)
- UI is static files in `web/`; API is Express in `server/`
- Room ID counter in `server/data/` (kept across deploys)
- Games are in-memory; restart clears active rooms
