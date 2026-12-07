import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { cspContent, inlineScriptBodies, injectCsp, sha256Hash } from '../../scripts/apply-csp.mjs';

test('hashes decoded inline scripts and leaves external ones alone', () => {
  const html = '<head><script src="/app.js"></script><script>console.log("&amp;")</script></head>';
  const bodies = inlineScriptBodies(html);
  assert.deepEqual(bodies, ['console.log("&")']);
  const expected = createHash('sha256').update('console.log("&")', 'utf8').digest('base64');
  assert.equal(sha256Hash(bodies[0]), `'sha256-${expected}'`);
});

test('csp meta matches the required directives', () => {
  const content = cspContent(["'sha256-abc'"]);
  assert.match(content, /^default-src 'none'/);
  assert.match(content, /script-src 'self' 'sha256-abc'/);
  assert.match(content, /style-src 'self' 'unsafe-inline'/);
  assert.match(content, /img-src 'self' data:/);
  assert.match(content, /connect-src https:\/\/pkxmbimaunigdncmdepk\.supabase\.co/);
  assert.match(content, /font-src 'self'/);
  assert.match(content, /form-action 'none'/);
  assert.match(content, /base-uri 'none'/);
  assert.match(content, /manifest-src 'self'/);
  const next = injectCsp('<head><title>DGLive</title></head>', content);
  assert.match(next, /<head><meta http-equiv="Content-Security-Policy"/);
  assert.doesNotMatch(next, /unsafe-eval/);
});
