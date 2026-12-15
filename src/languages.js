// Qo'llab-quvvatlanadigan tillar
const LANGUAGES = {
  uz: { name: "O'zbekcha", flag: '🇺🇿' },
  en: { name: 'English', flag: '🇬🇧' },
  ru: { name: 'Русский', flag: '🇷🇺' },
  tr: { name: 'Türkçe', flag: '🇹🇷' },
  de: { name: 'Deutsch', flag: '🇩🇪' },
  fr: { name: 'Français', flag: '🇫🇷' },
  es: { name: 'Español', flag: '🇪🇸' },
  ar: { name: 'العربية', flag: '🇸🇦' },
  ko: { name: '한국어', flag: '🇰🇷' },
  zh: { name: '中文', flag: '🇨🇳' },
};

const isSupported = (code) => Object.prototype.hasOwnProperty.call(LANGUAGES, code);

module.exports = { LANGUAGES, isSupported };
