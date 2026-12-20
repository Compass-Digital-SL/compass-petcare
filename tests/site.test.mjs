import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');

const attr = (re) => (html.match(re) || [])[1];

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = attr(/<title>([^<]+)<\/title>/);
  const desc = attr(/<meta name="description" content="([^"]+)"/);
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length}`);
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length}`);
  assert.match(desc, /concept/i);
});

test('canonical matches og:url', () => {
  const canon = attr(/<link rel="canonical" href="([^"]+)"/);
  const og = attr(/<meta property="og:url" content="([^"]+)"/);
  assert.equal(canon, og);
  assert.equal(canon, 'https://compass-petcare.vercel.app/');
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length > 10);
  for (const tag of imgs) {
    assert.match(tag, /\salt="/, tag);
    assert.match(tag, /\swidth="\d+"/, tag);
    assert.match(tag, /\sheight="\d+"/, tag);
  }
});

test('local asset paths exist', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:|mailto:|tel:|data:)/.test(u))
    .map((u) => u.split('?')[0]);
  for (const r of refs) assert.ok(existsSync(join(root, r)), `missing ${r}`);
  for (const m of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(existsSync(join(root, m[1])), `missing ${m[1]}`);
  assert.ok(existsSync(join(root, 'assets/js/scene.min.js')));
});

test('no placeholder or invented-contact patterns', () => {
  for (const src of [html, js]) {
    assert.doesNotMatch(src, /TODO|lorem|\[X\]/i);
  }
  const phones = (html.match(/\+?94[\s\d]{9,}/g) || []);
  assert.equal(phones.length, 0, 'phone numbers belong in CONFIG only');
  const emails = (html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []);
  assert.equal(emails.length, 0, 'emails belong in CONFIG only');
  assert.match(js, /whatsapp: '94763651998'/);
  assert.match(js, /email: 'info@compassdigital\.space'/);
});

test('no reviews, ratings or prices', () => {
  assert.doesNotMatch(html, /testimonial|\breview(s)?\b|★|rating|Rs\.?\s?\d|LKR/i);
});

test('JSON-LD parses and states it is a concept', () => {
  const block = attr(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const data = JSON.parse(block);
  const org = data['@graph'].find((n) => n['@type'] === 'Organization');
  assert.match(org.description, /fictional/i);
  assert.equal(org.address, undefined);
});

test('3D starts only after every constant it uses is declared', () => {
  const call = js.lastIndexOf('start3D();');
  assert.ok(call > 0);
  for (const name of ['CONFIG', 'PROGRAM_PHOTOS', 'CYCLE_NAMES', 'REDUCED', 'beats', 'leds', 'panelCycle']) {
    const decl = js.indexOf(`const ${name} `);
    assert.ok(decl >= 0 && decl < call, `${name} declared before start3D()`);
  }
  assert.ok(js.trimEnd().endsWith('start3D();'), 'start3D() is the last line');
});

test('one beat per program cycle plus the hero', () => {
  assert.equal((html.match(/class="beat /g) || []).length, 7);
  const photos = js.match(/PROGRAM_PHOTOS = \[([\s\S]*?)\]/)[1].match(/photo-/g);
  assert.equal(photos.length, 7);
});
