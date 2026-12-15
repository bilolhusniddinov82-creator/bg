require('dotenv').config();
const app = require('./src/server');
const { createBot } = require('./src/bot');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🌐 Veb-sayt: http://localhost:${PORT}`);
});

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
