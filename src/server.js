// Express.js server: REST API + veb-sahifa
const path = require('path');
const express = require('express');
const { translate } = require('./translator');
const { LANGUAGES, isSupported } = require('./languages');

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Tillar ro'yxati
app.get('/api/languages', (req, res) => {
  res.json(LANGUAGES);
});

// Tarjima: POST /api/translate  { "text": "...", "source": "auto", "target": "uz" }
app.post('/api/translate', async (req, res) => {
  const { text, source = 'auto', target = 'uz' } = req.body || {};

  if (!isSupported(target)) {
    return res.status(400).json({ error: `Noma'lum maqsad til: ${target}` });
  }
  if (source !== 'auto' && !isSupported(source)) {
    return res.status(400).json({ error: `Noma'lum manba til: ${source}` });
  }

  try {
    const result = await translate(text, target, source);
    res.json({ translatedText: result.text, source: result.source, target, provider: result.provider });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = app;
