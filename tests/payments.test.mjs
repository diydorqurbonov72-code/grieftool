import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), 'grieftool-payments-'));
delete process.env.MILLIDA_API_KEY;
process.env.MILLIDA_WEBHOOK_SECRET = 'test-secret-value-1234567890';

const { db, get, put, list } = await import('../lib/store.mjs');
const { verifySignature, applyPayment, paymentsConfigured } = await import('../lib/millida.mjs');

const sign = body => 'sha256=' + createHmac('sha256', process.env.MILLIDA_WEBHOOK_SECRET).update(body).digest('hex');
const order = id => ({
  id,
  nickname: 'Steve',
  product: { id: 'hero', name: 'HERO', duration: '30 дней' },
  amount: 9900,
  promo: 'PROMO10',
  payment: 'pending',
  delivery: 'not_started',
  invoiceId: 'clx_test_invoice',
  createdAt: new Date().toISOString(),
});

test('подпись проверяется по сырому телу и отклоняет подделку', () => {
  const body = Buffer.from('{"event":"invoice.paid"}');
  assert.equal(verifySignature(body, sign(body)), true);
  assert.equal(verifySignature(Buffer.from('{"event":"invoice.paid","x":1}'), sign(body)), false);
  assert.equal(verifySignature(body, 'sha256=deadbeef'), false);
  assert.equal(verifySignature(body, ''), false);
  assert.equal(verifySignature(body, undefined), false);
});

test('оплата отмечает заказ и выдаёт товар ровно один раз', () => {
  const id = '11111111-2222-3333-4444-555555555555';
  put('products', 'hero', { id: 'hero', name: 'HERO', deliveryCommands: ['lp user {player} parent add hero'] });
  put('promos', 'PROMO10', { id: 'PROMO10', code: 'PROMO10', percent: 10, used: 0, enabled: true });
  put('orders', id, order(id));

  const paid = applyPayment({ id: 'clx_test_invoice', externalId: id, amountKopecks: 9900, netKopecks: 9405, status: 'PAID' });
  assert.equal(paid.status, 'paid');
  assert.equal(get('orders', id).payment, 'paid');
  assert.equal(get('promos', 'PROMO10').used, 1);
  assert.equal(list('deliveries').length, 1);
  assert.deepEqual(get('deliveries', id).commands, ['lp user Steve parent add hero']);

  const again = applyPayment({ id: 'clx_test_invoice', externalId: id, amountKopecks: 9900, netKopecks: 9405, status: 'PAID' });
  assert.equal(again.status, 'duplicate');
  assert.equal(get('promos', 'PROMO10').used, 1);
  assert.equal(list('deliveries').length, 1);
});

test('расхождение суммы не выдаёт товар', () => {
  const id = '66666666-7777-8888-9999-000000000000';
  put('orders', id, order(id));
  const result = applyPayment({ id: 'clx_test_invoice', externalId: id, amountKopecks: 100 });
  assert.equal(result.status, 'mismatch');
  assert.equal(get('orders', id).payment, 'review');
  assert.equal(get('deliveries', id), null);
});

test('платежи выключены без ключа', () => {
  assert.equal(paymentsConfigured(), false);
  assert.ok(db().prepare('SELECT 1').get());
});
