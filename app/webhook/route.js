import { NextResponse } from 'next/server';
import { readBody } from '../../lib/security.mjs';
import { applyPayment, verifySignature } from '../../lib/millida.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (value, status = 200) => NextResponse.json(value, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const raw = await readBody(request, 65536, 5000).catch(() => null);
  if (!raw) return json({ error: 'Некорректный запрос' }, 400);
  if (!verifySignature(raw, request.headers.get('x-millida-signature'))) return json({ error: 'Неверная подпись' }, 401);

  let payload;
  try {
    payload = JSON.parse(raw.toString('utf8'));
  } catch {
    return json({ error: 'Некорректный JSON' }, 400);
  }

  const event = String(payload?.event || '');
  if (event === 'invoice.paid') {
    try {
      const result = applyPayment(payload.data || {});
      console.log('[webhook] invoice.paid', payload.data?.externalId || '-', result.status);
    } catch (error) {
      console.error('[webhook] invoice.paid не обработан:', error.message);
      return json({ error: 'Не удалось обработать событие' }, 500);
    }
  }
  return json({ ok: true });
}
