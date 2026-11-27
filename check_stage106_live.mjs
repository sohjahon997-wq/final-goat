#!/usr/bin/env node
'use strict';

const base = process.env.WORKER_BASE_URL || '';
const origin = process.env.EXPECTED_ORIGIN || '';
if (!base || !origin) {
  console.error('Set WORKER_BASE_URL and EXPECTED_ORIGIN in the owner-controlled environment. Do not enter or print API secrets.');
  process.exit(2);
}
let worker;
try { worker = new URL(base); } catch { console.error('WORKER_BASE_URL must be a valid HTTPS URL.'); process.exit(2); }
let expected;
try { expected = new URL(origin); } catch { console.error('EXPECTED_ORIGIN must be a valid HTTPS origin.'); process.exit(2); }
if (worker.protocol !== 'https:' || expected.protocol !== 'https:' || expected.origin !== origin.replace(/\/$/, '')) {
  console.error('Both Worker URL and exact browser origin must use HTTPS; EXPECTED_ORIGIN must contain only the origin.');
  process.exit(2);
}
if (worker.username || worker.password || worker.search || worker.hash) {
  console.error('WORKER_BASE_URL must not contain credentials, query strings, or fragments.');
  process.exit(2);
}
const healthUrl = new URL('/api/health', worker.origin);
try {
  const response = await fetch(healthUrl, { headers: { Origin: expected.origin }, signal: AbortSignal.timeout(10000), cache: 'no-store' });
  const data = await response.json().catch(() => ({}));
  const ok = response.ok && data.ok === true && data.configured === true && data.release === '106.0.0-calibrated-writing-ai-scoring' && data.storage === 'stateless';
  console.log(JSON.stringify({
    check: 'Stage106 live Worker readiness',
    httpStatus: response.status,
    workerRelease: data.release || null,
    configured: data.configured === true,
    statelessLabel: data.storage === 'stateless',
    passed: ok,
    note: 'Health check confirms binding/secret presence only; it does not verify paid provider assessment quality or data-retention terms.'
  }, null, 2));
  if (!ok) process.exit(1);
} catch (error) {
  console.error(`Stage106 live health check failed: ${error.message}`);
  process.exit(1);
}
