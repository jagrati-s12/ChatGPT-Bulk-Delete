import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const readProjectFile = (file) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');

test('manifest uses user-invoked access instead of automatic content scripts', async () => {
  const manifest = JSON.parse(await readProjectFile('manifest.json'));
  assert.deepEqual(manifest.permissions, ['activeTab', 'scripting']);
  assert.equal(manifest.content_scripts, undefined);
});

test('extension code has no remote code or unsafe dynamic evaluation', async () => {
  const source = await readProjectFile('content.js');
  assert.doesNotMatch(source, /\beval\s*\(|new\s+Function\s*\(|https?:\/\/(?!chatgpt\.com|chat\.openai\.com)/i);
  assert.doesNotMatch(source, /console\.(log|error)\([^)]*accessToken/i);
});
