import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONNECT_SRC = 'https://pkxmbimaunigdncmdepk.supabase.co';

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

export function decodeHtmlEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, digits) => String.fromCodePoint(Number(digits)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

export function inlineScriptBodies(html) {
  const bodies = [];
  SCRIPT_RE.lastIndex = 0;
  let match = SCRIPT_RE.exec(html);
  while (match) {
    const attrs = match[1] || '';
    if (!/\bsrc\s*=/i.test(attrs)) {
      bodies.push(decodeHtmlEntities(match[2]));
    }
    match = SCRIPT_RE.exec(html);
  }
  return bodies;
}

export function sha256Hash(text) {
  const digest = createHash('sha256').update(text, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}

export function cspContent(hashes) {
  const scriptSrc = ["'self'", ...hashes].join(' ');
  return [
    "default-src 'none'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    `connect-src ${CONNECT_SRC}`,
    "font-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
    "manifest-src 'self'",
  ].join('; ');
}

export function injectCsp(html, content) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${content}">`;
  if (/http-equiv=["']Content-Security-Policy["']/i.test(html)) {
    return html.replace(
      /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i,
      meta
    );
  }
  if (!/<head\b[^>]*>/i.test(html)) {
    throw new Error('Exported HTML is missing <head>');
  }
  return html.replace(/<head\b[^>]*>/i, (open) => `${open}${meta}`);
}

async function htmlFiles(dir) {
  const found = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await htmlFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      found.push(full);
    }
  }
  return found;
}

export async function applyCsp(outDir) {
  const files = await htmlFiles(outDir);
  if (files.length === 0) {
    throw new Error(`No HTML files in ${outDir}`);
  }
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    const hashes = inlineScriptBodies(html).map(sha256Hash);
    const next = injectCsp(html, cspContent(hashes));
    await writeFile(file, next);
  }
  return files.length;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../out');
  const count = await applyCsp(outDir);
  process.stdout.write(`Applied CSP to ${count} HTML file(s)\n`);
}
