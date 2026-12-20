const DEFAULT_ALLOWED_ORIGINS = [
  'https://the-securify.vercel.app',
  'https://the-securify-securify3.vercel.app',
  'https://the-securify-d8q4cuhi7-securify3.vercel.app',
  'https://the-securify-ia46m5mve-securify3.vercel.app',
  'https://thesecurify.com',
  'https://www.thesecurify.com'
];

function isAllowedOrigin(origin, configured) {
  const configuredOrigins = String(configured || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return DEFAULT_ALLOWED_ORIGINS.includes(origin) || configuredOrigins.includes(origin);
}

module.exports = { isAllowedOrigin, DEFAULT_ALLOWED_ORIGINS };
