import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Telegraf, Markup } from 'telegraf';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateDorks } from './lib/generator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'http://localhost:3000';
const PORT = process.env.PORT || 3000;
const PUBLIC_URL = process.env.PUBLIC_URL || WEBAPP_URL;

if (!BOT_TOKEN) {
  console.error('Missing BOT_TOKEN in .env');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Mini App static files ---
app.use('/app', express.static(path.join(__dirname, 'webapp')));

// Home page
app.get('/', (_req, res) => {
  res.send(`<html><head><meta charset="utf-8"/><title>Dork Maker Pro</title></head>
  <body style="font-family:system-ui, sans-serif; padding:24px;">
  <h1>Dork Maker Pro</h1>
  <p>Open from Telegram with <code>/start</code> → <b>Open Dork Maker</b>.</p>
  <p>Mini App URL: <a href="/app/index.html">/app/index.html</a></p>
  </body></html>`);
});

// API: generate dorks (used by WebApp)
app.post('/api/generate', (req, res) => {
  try {
    const data = generateDorks(req.body || {});
    res.json({ ok: true, ...data });
  } catch (e) {
    console.error(e);
    res.status(400).json({ ok: false, error: e.message });
  }
});

// --- Telegram Bot ---
bot.on('web_app_data', (ctx) => {
  try {
    const data = ctx.webAppData?.data || '';
    if (data) ctx.reply(`Dorks received from Mini App:\n\n${data}`.slice(0, 4000));
  } catch (e) { console.error(e); }
});

bot.start((ctx) => ctx.reply(
  'Welcome to Dork Maker Pro! Build advanced, OSINT-safe dork combos.',
  Markup.inlineKeyboard([ Markup.button.webApp('Open Dork Maker', `${WEBAPP_URL}/app/index.html`) ])
));

bot.command('help', (ctx) => ctx.reply('Send a keyword (e.g., "shopify shop") or open the Mini App for full power.'));

bot.on('text', async (ctx) => {
  const q = ctx.message.text?.trim();
  if (!q) return;
  const { list } = generateDorks({
    query: q,
    platforms: ['generic','shopify','shoplazza','woocommerce'],
    operators: { quotes:true, inurl:true, intitle:true, intext:false, site:true, starSubdomain:true, orGroups:true, excludeAdmin:true, cacheRelated:false },
    extras: { indexOf:false, sitemapRobots:true, ext:['pdf','csv','xls'] },
    aggressive: false,
    limit: 150
  });
  await ctx.reply(`Here are some pro dorks for: "${q}"\n\n` + list.slice(0, 20).join('\n'));
  await ctx.reply('Open the Mini App for full control →', Markup.inlineKeyboard([Markup.button.webApp('Open Dork Maker', `${WEBAPP_URL}/app/index.html`)]));
});

// Health check
app.get('/healthz', (_req, res) => res.json({ ok: true }));

async function launch() {
  if (process.env.NODE_ENV === 'production' && PUBLIC_URL) {
    const webhookPath = `/telegraf/${bot.secretPathComponent()}`;
    await bot.telegram.setWebhook(`${PUBLIC_URL}${webhookPath}`);
    app.use(bot.webhookCallback(webhookPath));
    console.log('Webhook set:', `${PUBLIC_URL}${webhookPath}`);
  } else {
    await bot.launch();
    console.log('Bot launched with long polling');
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
  }
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}
launch();
