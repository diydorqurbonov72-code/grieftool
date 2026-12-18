import Link from 'next/link';

export const metadata = { title: 'Оплата не прошла — GriefTool', robots: { index: false, follow: false } };

export default function PayError() {
  return (
    <main className="site-main new-home">
      <section className="prose" style={{ maxWidth: 640, margin: '0 auto', padding: '72px 20px' }}>
        <span className="section-label">ОПЛАТА</span>
        <h1>Платёж не прошёл</h1>
        <p>Деньги не списаны. Проверь ник, попробуй другой способ оплаты или повтори заказ в магазине.</p>
        <p>Если деньги всё же списались, напиши администрации и укажи номер заказа.</p>
        <Link className="button button-orange" href="/main">Вернуться в магазин</Link>
      </section>
    </main>
  );
}
