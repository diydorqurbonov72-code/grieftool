import { get, put, list, audit } from './store.mjs';

export function deliveryCommands(order, product = get('products', order?.product?.id) || {}) {
  const commands = Array.isArray(product.deliveryCommands) ? product.deliveryCommands : [];
  return commands.map(command => command.replaceAll('{player}', order.nickname).replaceAll('{quantity}', String(order.quantity || 1)));
}

export function enqueueDelivery(order) {
  const createdAt = new Date().toISOString();
  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : [{ product: order.product, quantity: order.quantity || 1 }];
  return items.map((item, index) => {
    const product = get('products', item.product?.id) || item.product || {};
    const id = items.length > 1 ? order.id + '-' + (index + 1) : order.id;
    const record = {
      id,
      orderId: order.id,
      nickname: order.nickname,
      productId: item.product?.id || '',
      commands: deliveryCommands({...order, quantity: item.quantity || 1}, product),
      status: 'queued',
      attempts: 0,
      createdAt,
    };
    put('deliveries', record.id, record);
    return record;
  });
}

export function claimDeliveries(limit = 20) {
  const size = Math.max(1, Math.min(20, Number(limit) || 20));
  const rows = list('deliveries').filter(item => item.status === 'queued').slice(0, size);
  for (const item of rows) {
    put('deliveries', item.id, {
      ...item,
      status: 'reserved',
      attempts: (item.attempts || 0) + 1,
      reservedAt: new Date().toISOString(),
    });
  }
  return rows;
}

export function ackDelivery(id, success, message = '') {
  const item = get('deliveries', String(id || ''));
  if (!item) return null;
  const status = success ? 'delivered' : item.attempts >= 5 ? 'failed' : 'queued';
  put('deliveries', item.id, { ...item, status, message: String(message).slice(0, 500), updatedAt: new Date().toISOString() });
  audit(success ? 'Товар выдан' : 'Ошибка выдачи', item.orderId + ' · ' + item.nickname);
  return { ...item, status };
}
