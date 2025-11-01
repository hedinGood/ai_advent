sudo apt update
sudo apt -y install curl git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt -y install nodejs
node -v && npm -v


sudo mkdir -p /opt/ygpt-bot && sudo chown $USER:$USER /opt/ygpt-bot
cd /opt/ygpt-bot
# Скопируй сюда index.mjs, package.json и .env
npm i


sudo tee /etc/systemd/system/telegram-bot.service > /dev/null <<'EOF'
[Unit]
Description=Telegram Bot (YandexGPT)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=%i
WorkingDirectory=/opt/ygpt-bot
Environment=NODE_ENV=production
EnvironmentFile=/opt/ygpt-bot/.env
ExecStart=/usr/bin/node /opt/ygpt-bot/index.mjs
Restart=always
RestartSec=3
NoNewPrivileges=yes
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now telegram-bot.service
journalctl -u telegram-bot -f
