// Tarjima xizmati: avval LibreTranslate, ishlamasa — MyMemory (bepul, kalitsiz) zaxira API
const { isSupported } = require('./languages');
const LIBRE_URL = (process.env.LIBRETRANSLATE_URL || 'https://de.libretranslate.com').replace(/\/+$/, '');
const LIBRE_KEY = process.env.LIBRETRANSLATE_API_KEY || '';
const MAX_LENGTH = 500; // MyMemory bitta so'rovda ~500 belgigacha qabul qiladi
let libreEnabled = true;

async function libreTranslate(text, source, target) {
  const body = { q: text, source, target, format: 'text' };
  if (LIBRE_KEY) body.api_key = LIBRE_KEY;

  const res = await fetch(`${LIBRE_URL}/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.translatedText) {
    throw new Error(data.error || `LibreTranslate HTTP ${res.status}`);
  }
  return {
    text: data.translatedText,
    source: data.detectedLanguage?.language || source,
    provider: 'LibreTranslate',
  };
}

// MyMemory ba'zan HTML-kodlangan belgilar qaytaradi: "do&#39;stim" → "do'stim"
function decodeEntities(str) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return str.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return named[e.toLowerCase()] ?? m;
  });
}

async function myMemoryRequest(text, source, target) {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', `${source}|${target}`);
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const data = await res.json();
  if (data.responseStatus !== 200 && data.responseStatus !== '200') {
    throw new Error(data.responseDetails || `MyMemory HTTP ${data.responseStatus}`);
  }
  return data.responseData;
}

async function myMemoryTranslate(text, source, target) {
  if (source === target) return { text, source, provider: 'MyMemory' };

  // "autodetect" tilni aniqlaydi va odatda shu so'rovning o'zida tarjimani ham qaytaradi
  let data;
  try {
    data = await myMemoryRequest(text, source === 'auto' ? 'autodetect' : source, target);
  } catch (err) {
    // Aniqlangan til maqsad til bilan bir xil — matn allaqachon kerakli tilda
    if (/DISTINCT LANGUAGES/i.test(err.message)) return { text, source: target, provider: 'MyMemory' };
    throw err;
  }
  const src = source === 'auto' ? data.detectedLanguage || 'auto' : source;
  // Matn allaqachon maqsad tilida bo'lsa, tarjima bo'sh keladi
  if (!data.translatedText && src === target) return { text, source: src, provider: 'MyMemory' };
  if (!data.translatedText) throw new Error('MyMemory bo‘sh javob qaytardi');
  return { text: decodeEntities(data.translatedText), source: src, provider: 'MyMemory' };
}

/**
 * Matnni tarjima qiladi.
 * @param {string} text   tarjima qilinadigan matn
 * @param {string} target maqsad til kodi (masalan "uz")
 * @param {string} source manba til kodi yoki "auto"
 */
async function translate(text, target, source = 'auto') {
  text = String(text || '').trim();
  if (!text) throw new Error('Matn bo‘sh');
  if (text.length > MAX_LENGTH) throw new Error(`Matn juda uzun (maksimal ${MAX_LENGTH} belgi)`);

  if (libreEnabled) {
    try {
      return await libreTranslate(text, source, target);
    } catch (err) {
      if (/api.?key|API-Schl/i.test(err.message)) {
        // Kalit kerak, lekin berilmagan — qayta urinib o'tirmaymiz
        libreEnabled = false;
        console.warn('[translator] LibreTranslate API key talab qiladi (.env → LIBRETRANSLATE_API_KEY). Endi MyMemory ishlatiladi.');
      } else {
        console.warn(`[translator] LibreTranslate ishlamadi (${err.message}) → MyMemory`);
      }
    }
  }
  const result = await myMemoryTranslate(text, source, target);

  // MyMemory qisqa o'zbekcha matnni ko'pincha noto'g'ri aniqlaydi (masalan "luo", "mt").
  // Aniqlangan til ro'yxatimizda bo'lmasa — matnni o'zbekcha deb qayta tarjima qilamiz.
  if (source === 'auto' && !isSupported(result.source) && target !== 'uz') {
    return myMemoryTranslate(text, 'uz', target);
  }
  return result;
}

module.exports = { translate, MAX_LENGTH };
