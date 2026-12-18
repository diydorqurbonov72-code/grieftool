import { createHmac, timingSafeEqual } from 'node:crypto';
import { db, get, put, audit } from './store.mjs';
import { enqueueDelivery } from './delivery.mjs';

const apiKey = () => String(process.env.MILLIDA_API_KEY || '').trim();
const appOrigin = () => String(process.env.APP_ORIGIN || '').replace(/\/+$/, '');
const apiBase = () => (process.env.MILLIDA_API_BASE || 'https://api.millida.net').replace(/\/+$/, '');

export function paymentsConfigured() {
  return /^mtk_(live|test)_[A-Za-z0-9_-]{10,}$/.test(apiKey());
}

function paymentError(message, status = 502) {
  return Object.assign(new Error(message), { status });
}

export async function createInvoice({ externalId, amountKopecks, description, nickname, origin: requestOrigin }) {
  if (!paymentsConfigured()) throw paymentError('Платёжная система не настроена', 503);
  const origin = String(requestOrigin || appOrigin()).replace(/\/+$/, '');
  if (!/^https?:\/\/[^/]+/.test(origin)) throw paymentError('Не задан адрес сайта для возврата с оплаты', 503);
  if (/(^|\/\/)(localhost|127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)(:|\/|$)/i.test(origin) && process.env.NODE_ENV === 'production')
    throw paymentError('Сайт открыт по внутреннему адресу. Задай APP_ORIGIN с публичным доменом.', 503);
  let response;
  try {
    response = await fetch(apiBase() + '/v2/merchant/invoices', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        externalId,
        amountKopecks,
        description: String(description).slice(0, 200),
        playerNickname: nickname,
        successUrl: origin + '/pay/done',
        failureUrl: origin + '/pay/error',
      }),
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    });
  } catch {
    throw paymentError('Платёжная система не отвечает. Попробуй позже.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.message === 'string' ? data.message.slice(0, 200) : 'Не удалось создать счёт на оплату';
    throw paymentError(detail);
  }
  if (typeof data?.paymentUrl !== 'string' || !data.paymentUrl.startsWith('https://') || data.externalId !== externalId) {
    throw paymentError('Платёжная система вернула некорректный счёт');
  }
  return {
    id: String(data.id || ''),
    paymentUrl: data.paymentUrl,
    amountKopecks: Number(data.amountKopecks),
    netKopecks: Number(data.netKopecks),
  };
}

export function verifySignature(rawBody, header) {
  const secret = String(process.env.MILLIDA_WEBHOOK_SECRET || '');
  if (secret.length < 16 || typeof header !== 'string' || header.length > 200) return false;
  const expected = 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex');
  const received = Buffer.from(header);
  const want = Buffer.from(expected);
  return received.length === want.length && timingSafeEqual(received, want);
}

const iso = () => new Date().toISOString();

export function applyPayment(data) {
  const externalId = typeof data?.externalId === 'string' ? data.externalId : '';
  if (!/^[a-f0-9-]{36}$/i.test(externalId)) return { status: 'ignored', reason: 'bad_external_id' };
  const invoiceId = typeof data?.id === 'string' ? data.id : '';
  const amount = Number(data?.amountKopecks);

  db().exec('BEGIN IMMEDIATE');
  try {
    const order = get('orders', externalId);
    if (!order) {
      db().exec('ROLLBACK');
      return { status: 'ignored', reason: 'order_not_found' };
    }
    if (order.payment === 'paid' || order.payment === 'refunded') {
      db().exec('ROLLBACK');
      return { status: 'duplicate', order };
    }
    if (order.invoiceId && invoiceId && order.invoiceId !== invoiceId) {
      audit('Оплата с чужим счётом', externalId + ' · ' + invoiceId.slice(0, 40));
      db().exec('ROLLBACK');
      return { status: 'ignored', reason: 'invoice_mismatch' };
    }
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      db().exec('ROLLBACK');
      return { status: 'ignored', reason: 'bad_amount' };
    }
    if (amount !== order.amount) {
      put('orders', externalId, { ...order, payment: 'review', paidAmount: amount, invoiceId, paidAt: iso() });
      audit('Оплата с расхождением суммы', externalId + ' · ' + amount + ' вместо ' + order.amount);
      db().exec('COMMIT');
      return { status: 'mismatch' };
    }

    const net = Number(data?.netKopecks);
    const paid = {
      ...order,
      payment: 'paid',
      paidAmount: amount,
      netKopecks: Number.isSafeInteger(net) ? net : null,
      invoiceId: invoiceId || order.invoiceId || '',
      paidAt: iso(),
      delivery: 'queued',
    };
    put('orders', externalId, paid);
    if (order.promo) {
      const promo = get('promos', order.promo);
      if (promo) put('promos', promo.code, { ...promo, used: (promo.used || 0) + 1 });
    }
    enqueueDelivery(paid);
    db().exec('COMMIT');
    return { status: 'paid', order: paid };
  } catch (error) {
    try { db().exec('ROLLBACK'); } catch {}
    throw error;
  }
}
