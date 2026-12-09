import { readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url);
const ROOT = DIST.pathname;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const htmlFiles = await walk(ROOT);

const seen = new Set();
const brokenInternal = [];
const externalLinks = new Set();

for (const file of htmlFiles) {
  const url = file.replace(ROOT, '/').replace(/\/index\.html$/, '/');
  seen.add(url);
}

function resolveInternal(from, href) {
  const u = new URL(href, 'http://local' + from);
  return u.pathname;
}

function existsInDist(pathname) {
  if (pathname.endsWith('/')) {
    return seen.has(pathname) || seen.has(pathname.replace(/\/$/, ''));
  }
  // check plain file under dist
  return seen.has(pathname + '/') || seen.has(pathname);
}

const hrefRe = /href\s*=\s*"([^"]+)"/g;

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const fromUrl = '/' + file.replace(ROOT, '').replace(/index\.html$/, '');
  let m;
  while ((m = hrefRe.exec(html))) {
    let href = m[1];
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('data:') || href.startsWith('tel:')) continue;
    if (/^https?:\/\//i.test(href) || href.startsWith('//')) {
      externalLinks.add(href);
      continue;
    }
    const resolved = resolveInternal(fromUrl, href);
    // strip hash
    const [p] = resolved.split('#');
    // allow asset files (not html)
    if (/\.[a-z0-9]+$/i.test(p)) {
      // check real file on disk
      try {
        await readFile(join(ROOT, p));
      } catch {
        brokenInternal.push({ from: fromUrl, href, resolved: p });
      }
      continue;
    }
    // directory-style path
    const dir = p.endsWith('/') ? p : p + '/';
    if (!existsInDist(dir)) {
      brokenInternal.push({ from: fromUrl, href, resolved: dir });
    }
  }
}

console.log('Pages:', seen.size);
console.log('Broken internal links:', brokenInternal.length);
for (const b of brokenInternal) console.log('  ', b);
console.log('Unique external hosts:');
const hosts = new Set();
for (const u of externalLinks) {
  try { hosts.add(new URL(u).host); } catch {}
}
for (const h of [...hosts].sort()) console.log('  ', h);
