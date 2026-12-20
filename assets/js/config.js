// Frontend runtime config (no secrets).
// Set this to your Render backend base URL in production, e.g. "https://securify-backend.onrender.com"
// Leave empty to use same-origin (useful for local dev with a proxy).
(function () {
  var meta = document.querySelector('meta[name="securify-api-base"]');
  var fromMeta = meta && meta.content ? meta.content.trim() : '';
  window.SECURIFY_API_BASE = window.SECURIFY_API_BASE || fromMeta || '';
})();
