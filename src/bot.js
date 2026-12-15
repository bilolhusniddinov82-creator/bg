// Telegram bot (Telegraf)
const { Telegraf, Markup } = require('telegraf');
const { translate, MAX_LENGTH } = require('./translator');
const { LANGUAGES, isSupported } = require('./languages');

// Har bir foydalanuvchi tanlagan til (xotirada saqlanadi)
const userLang = new Map();
const DEFAULT_TARGET = 'en';

const langLabel = (code) => (LANGUAGES[code] ? `${LANGUAGES[code].flag} ${LANGUAGES[code].name}` : code);

function languageKeyboard(current) {
  const buttons = Object.keys(LANGUAGES).map((code) =>
    Markup.button.callback(`${code === current ? '✅ ' : ''}${langLabel(code)}`, `lang:${code}`)
  );
  const rows = [];
  for (let i = 0; i < buttons.length; i += 2) rows.push(buttons.slice(i, i + 2));
  return Markup.inlineKeyboard(rows);
}

function createBot(token) {
  const bot = new Telegraf(token);

  bot.start((ctx) => {
    const target = userLang.get(ctx.from.id) || DEFAULT_TARGET;
    return ctx.reply(
      `🌍 Salom, ${ctx.from.first_name}! Men Translator Bot'man.\n\n` +
        `👉 Menga istalgan matnni yuboring — men uni tarjima qilaman.\n` +
        `🎯 Hozirgi til: ${langLabel(target)}\n\n` +
        `🔄 Tilni o'zgartirish: /til\nℹ️ Yordam: /help`,
      languageKeyboard(target)
    );
  });

  bot.help((ctx) =>
    ctx.reply(
      'ℹ️ Qanday foydalanish:\n\n' +
        '1. /til — qaysi tilga tarjima qilishni tanlang\n' +
        '2. Matn yuboring — bot tilni o‘zi aniqlab, tarjima qiladi\n\n' +
        `Maksimal uzunlik: ${MAX_LENGTH} belgi.`
    )
  );

  bot.command(['til', 'lang'], (ctx) => {
    const target = userLang.get(ctx.from.id) || DEFAULT_TARGET;
    return ctx.reply('🔄 Qaysi tilga tarjima qilay?', languageKeyboard(target));
  });

  bot.action(/^lang:(\w+)$/, async (ctx) => {
    const code = ctx.match[1];
    if (!isSupported(code)) return ctx.answerCbQuery('Noma’lum til');
    userLang.set(ctx.from.id, code);
    await ctx.answerCbQuery(`Tanlandi: ${LANGUAGES[code].name}`);
    await ctx.editMessageReplyMarkup(languageKeyboard(code).reply_markup).catch(() => {});
    return ctx.reply(`✅ Endi matnlar ${langLabel(code)} tiliga tarjima qilinadi. Matn yuboring!`);
  });

  bot.on('text', async (ctx) => {
    const text = ctx.message.text;
    if (text.startsWith('/')) return; // noma'lum buyruqlar
    const target = userLang.get(ctx.from.id) || DEFAULT_TARGET;

    await ctx.sendChatAction('typing');
    try {
      const result = await translate(text, target, 'auto');
      return ctx.reply(`${result.text}\n\n— ${langLabel(result.source)} → ${langLabel(target)}`, {
        reply_parameters: { message_id: ctx.message.message_id },
      });
    } catch (err) {
      return ctx.reply(`❌ Tarjima qilib bo‘lmadi: ${err.message}`);
    }
  });

  bot.on('message', (ctx) => ctx.reply('📝 Iltimos, faqat matn yuboring.'));

  bot.catch((err) => console.error('[bot] xato:', err));
  return bot;
}

module.exports = { createBot };
