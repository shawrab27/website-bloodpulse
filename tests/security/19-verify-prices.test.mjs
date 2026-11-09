import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, getSrcFiles } from './common.mjs';

/**
 * 19 Verify prices:
 * N/A check proven by absence: static site does not execute financial transactions, checkout flows, or payments.
 */
export function runCheck() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  const srcFiles = getSrcFiles();

  // Search for payment gateways, checkout APIs, and pricing transactions (excluding graphic stripe comments)
  const paymentGateways = [
    /https?:\/\/[^\s'"`]*(stripe\.com|paypal\.com|razorpay|braintree|authorize\.net)/i,
    /\b(checkout\.js|paymentRequest|createPaymentIntent|clientSecret|cartTotal)\b/i,
  ];

  const matches = [];
  for (const pat of paymentGateways) {
    if (pat.test(indexHtml)) matches.push('index.html');
    for (const f of srcFiles) {
      if (!f.endsWith('.js')) continue;
      const content = fs.readFileSync(f, 'utf-8');
      if (pat.test(content)) matches.push(path.basename(f));
    }
  }

  const pass = matches.length === 0;

  return {
    id: '19',
    name: 'Verify prices',
    type: 'N/A',
    pass,
    status: pass ? 'PASS' : 'FAIL',
    details: pass
      ? 'Proven by absence: 0 payment gateways, checkout scripts, or pricing transactions'
      : `Detected payment transaction references in: ${matches.join(', ')}`,
  };
}

if (process.argv[1] && process.argv[1].endsWith('19-verify-prices.test.mjs')) {
  const res = runCheck();
  console.log(`[${res.id}] ${res.name} (${res.type}): ${res.status} - ${res.details}`);
  process.exit(res.pass ? 0 : 1);
}
