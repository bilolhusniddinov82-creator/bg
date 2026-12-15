require('dotenv').config();
const app = require('./src/server');
const { createBot } = require('./src/bot');

const PORT = Number(process.env.PORT) || 3000;
// Railway'da public domen 9090-portga ulangan. Railway bergan PORT boshqa bo'lsa,
// ikkala portda ham tinglaymiz — domen sozlamasi qanday bo'lmasin sayt ochiladi.
const DOMAIN_PORT = 9090;
const ports = process.env.RAILWAY_ENVIRONMENT ? [...new Set([PORT, DOMAIN_PORT])] : [PORT];

for (const port of ports) {
  app.listen(port, () => console.log(`🌐 Veb-sayt:bg-production-fdbba932.up.railway.app`));
}

if (process.env.BOT_TOKEN) {
  const bot = createBot(process.env.BOT_TOKEN);
  bot.telegram
    .setMyCommands([
      { command: 'start', description: 'Botni ishga tushirish' },
      { command: 'til', description: 'Tarjima tilini tanlash' },
      { command: 'help', description: 'Yordam' },
    ])
    .catch(() => {});
  bot
    .launch(() => console.log('🤖 Telegram bot ishga tushdi'))
    .catch((err) => console.error('❌ Bot ishga tushmadi (BOT_TOKEN to‘g‘rimi?):', err.message));

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
} else {
  console.log('ℹ️  BOT_TOKEN berilmagan — faqat veb-sayt ishlaydi (.env faylini tekshiring)');
}
