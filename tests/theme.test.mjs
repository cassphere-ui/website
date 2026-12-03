import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const code = fs.readFileSync(new URL('../src/assets/js/shared/theme-init.js', import.meta.url), 'utf8');

function run(value, blocked = false) {
  const document = { documentElement: { dataset: {} } };
  vm.runInNewContext(code, {
    document,
    localStorage: { getItem() { if (blocked) throw new Error('Storage disabled'); return value; } }
  });
  return document.documentElement.dataset.theme;
}

test('valid dark preference is restored', () => assert.equal(run('dark'), 'dark'));
test('valid light preference is restored', () => assert.equal(run('light'), 'light'));
test('untrusted and malformed preferences are not interpolated into the DOM', () => {
  for (const value of [null, 'DARK', '<script>alert(1)</script>', 'dark\" onload=alert(1)', '../../private']) {
    assert.equal(run(value), 'light');
  }
});
test('a storage permission failure still leaves a readable default', () => assert.equal(run(null, true), 'light'));
