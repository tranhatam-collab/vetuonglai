import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('static public source retains payment HOLD, not a settlement readiness claim', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /data-i18n="tagHold">HOLD/);
  assert.match(html, /Chưa nhận thanh toán/);
  assert.match(html, /public operation has not yet been verified/);
  assert.doesNotMatch(html, /href=["']https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|paypal\.me)\//);
  assert.doesNotMatch(html, /STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|secretsHint/);
  assert.doesNotMatch(html, /setHint\(/);
});

test('hub asset paths resolve to real CSS/JS, not nested empty stubs', () => {
  assert.equal(existsSync(new URL('../assets/styles.css', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/app-registry.js', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/assets/app-registry.js', import.meta.url)), false);

  const css = readFileSync(new URL('../assets/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.app-card\s*\{/);
  assert.doesNotMatch(css.trim(), /^\[/);

  const js = readFileSync(new URL('../assets/app-registry.js', import.meta.url), 'utf8');
  assert.match(js, /data-apps-container/);
  assert.match(js, /apps\./);
});

test('app registries use honest statuses aligned to public hub map', () => {
  const vi = JSON.parse(readFileSync(new URL('../data/apps.vi.json', import.meta.url), 'utf8'));
  const en = JSON.parse(readFileSync(new URL('../data/apps.en.json', import.meta.url), 'utf8'));
  assert.equal(vi.length, en.length);

  const expected = {
    vc: 'live',
    edu: 'preview',
    life: 'planned',
    green: 'live',
    finance: 'live',
    invest: 'planned',
  };

  for (const apps of [vi, en]) {
    const byKey = Object.fromEntries(apps.map((a) => [a.key, a]));
    for (const [key, status] of Object.entries(expected)) {
      assert.ok(byKey[key], `missing key ${key}`);
      assert.equal(byKey[key].status, status);
      assert.match(byKey[key].url, /^https:\/\/[a-z]+\.vetuonglai\.com$/);
    }
    assert.equal(Object.hasOwn(byKey, 'live'), false);
  }
});
