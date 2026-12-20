const assert = require('node:assert/strict');
const test = require('node:test');

const { isAllowedOrigin } = require('../src/lib/origins');

test('allows the stable Vercel aliases for the Securify frontend', () => {
  assert.equal(isAllowedOrigin('https://the-securify.vercel.app', ''), true);
  assert.equal(isAllowedOrigin('https://the-securify-securify3.vercel.app', ''), true);
  assert.equal(isAllowedOrigin('https://the-securify-d8q4cuhi7-securify3.vercel.app', ''), true);
});

test('allows custom origins from a comma-separated allowlist', () => {
  const configured = [
    'https://the-securify-ia46m5mve-securify3.vercel.app',
    ' https://securify.example.com ',
    ''
  ].join(',');

  assert.equal(isAllowedOrigin('https://securify.example.com', configured), true);
});

test('allows the Securify production custom domains', () => {
  assert.equal(isAllowedOrigin('https://thesecurify.com', ''), true);
  assert.equal(isAllowedOrigin('https://www.thesecurify.com', ''), true);
});

test('rejects origins that are not allowlisted', () => {
  assert.equal(isAllowedOrigin('https://not-securify.example.com', 'https://securify.example.com'), false);
});
