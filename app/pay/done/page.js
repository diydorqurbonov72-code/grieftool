import Link from 'next/link';

export const metadata = { title: 'Оплата — GriefTool', robots: { index: false, follow: false } };

export default function PayDone() {
  return (
    <main className="site-main new-home">
      <section className="prose" style={{ maxWidth: 640, margin: '0 auto', padding: '72px 20px' }}>
        <span className="section-label">ОПЛАТА</span>
        <h1>Спасибо! Проверяем платёж</h1>
        <p>Мы получим подтверждение об оплате в течение минуты. Если оплата прошла, товар выдадут в Minecraft автоматически.</p>
        <p>Параметры в адресе страницы — только для интерфейса. Заказ считается оплаченным, когда приходит уведомление от платёжной системы.</p>
        <Link className="button button-orange" href="/main">Вернуться в магазин</Link>
      </section>
    </main>
  );
}
