# Telegram Dork Maker Pro

A professional **Telegram Bot + Mini App** that generates **OSINT‑safe dork combinations** for e‑commerce discovery.
No AI dependency required. Built with **Node.js**, **Telegraf**, and **Express**.

## Features
- Platforms: Shopify, Shoplazza, WooCommerce, Magento, OpenCart, BigCommerce, PrestaShop, Wix, Squarespace, Weebly, Ecwid, VTEX, SFCC, Shopline, Generic
- Operators: `site:`, `site:*.domain`, `inurl:`, `intitle:`, `intext:`, `"quotes"`, OR groups, exclude admin/cart/login, optional `cache:`/`related:`
- Extras: filetypes (`pdf,xls,csv,txt,…`), `sitemap.xml`/`robots.txt`, optional `"index of"`, **Aggressive** combo mode
- Mini App: copy to clipboard or send results back to chat

## Quick Start (Local)
```bash
git clone https://github.com/<you>/<repo>.git
cd <repo>
cp .env.example .env
# Edit .env → BOT_TOKEN, WEBAPP_URL=http://localhost:3000
npm i
npm run dev
```
Open Telegram → `/start` → **Open Dork Maker**.

## Environment Variables
```
BOT_TOKEN=123456:ABC...      # from @BotFather
WEBAPP_URL=https://your-domain
PUBLIC_URL=https://your-domain  # used for Telegram webhook in production
PORT=3000
NODE_ENV=production
```

## Deploy
Any Node host works. For production, set `PUBLIC_URL` to valid HTTPS so the bot can set a webhook.
Health check: `GET /healthz` → `{ ok: true }`

## Project Structure
```
src/
  index.js            # Telegraf bot + Express server + API
  lib/generator.js    # Pro dork generator (platform footprints + operators)
  webapp/index.html   # Telegram Mini App UI
.env.example
package.json
```

## GitHub Actions (CI)
This repo includes a minimal CI workflow to install deps and run a basic build check on pushes/PRs.

## Safety
This tool is designed for **public OSINT discovery** only. It avoids patterns aimed at private/sensitive data.
Use responsibly and follow the laws in your jurisdiction.
```
