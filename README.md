# 🌍 Translator Bot

Matnni bir tildan boshqasiga tarjima qiladigan Telegram bot va veb-sayt.

**Texnologiyalar:** Node.js, Express.js, Telegraf (Telegram), LibreTranslate API (zaxira: MyMemory API)

## Funksiyalar
- 🌐 Matnni tarjima qilish (tilni avtomatik aniqlaydi)
- 🔄 Til tanlash (10 ta til: uz, en, ru, tr, de, fr, es, ar, ko, zh)
- ⚡ Real-time natija (veb-sahifada yozish bilan tarjima chiqadi)

## Ishga tushirish
```bash
npm install
cp .env.example .env   # BOT_TOKEN ni @BotFather dan olib yozing
npm start
```
- Veb-sayt: http://localhost:3000
- Telegram: botga `/start` yozing, `/til` bilan tilni tanlang va matn yuboring

## API
```
POST /api/translate
{ "text": "Hello", "source": "auto", "target": "uz" }
→ { "translatedText": "Salom", "source": "en", "target": "uz", "provider": "MyMemory" }

GET /api/languages
```

## Tarjima API haqida
Public LibreTranslate manzillari (`libretranslate.de` → `de.libretranslate.com`) endi **API key** talab qiladi.
Kalitni https://portal.libretranslate.com dan olib, `.env` dagi `LIBRETRANSLATE_API_KEY` ga yozsangiz LibreTranslate ishlatiladi.
Kalit bo'lmasa, bot avtomatik ravishda bepul **MyMemory** API ga o'tadi — hech narsa sozlash shart emas.

## Tuzilma
```
index.js            — server va botni ishga tushiradi
src/server.js       — Express REST API
src/bot.js          — Telegram bot
src/translator.js   — tarjima xizmati (LibreTranslate + MyMemory)
src/languages.js    — tillar ro'yxati
public/index.html   — veb-interfeys
```
