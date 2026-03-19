import Link from 'next/link';

export const metadata = {
  title: 'Панель управления',
};

export default function AdminPage() {
  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div style={{ maxWidth: '760px', margin: '0 auto 20px' }}>
          <Link
            href="/"
            style={{
              display: 'inline-block',
              textDecoration: 'none',
              color: 'inherit',
              fontSize: '15px',
              opacity: '0.75',
            }}
          >
            ← На главную
          </Link>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>

        <div
          style={{
            maxWidth: '760px',
            margin: '40px auto 0',
            lineHeight: '1.8',
            fontSize: '17px',
          }}
        >
          <p style={{ marginBottom: '28px' }}>
            Здесь будет твоя панель управления проектом СНОЯВЬ. Через неё позже
            можно будет менять лимиты, тарифы и следить за жизнью архива.
          </p>

          <div
            style={{
              border: '1px solid rgba(70, 52, 32, 0.28)',
              padding: '24px',
              background: 'rgba(255, 252, 245, 0.36)',
              boxShadow: 'inset 0 0 0 1px rgba(120, 95, 65, 0.08)',
              marginBottom: '24px',
            }}
          >
            <p
              style={{
                fontSize: '13px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                opacity: '0.6',
                marginBottom: '10px',
              }}
            >
              Скоро здесь
            </p>

            <ul
              style={{
                margin: '0 0 0 18px',
                padding: 0,
              }}
            >
              <li>изменение числа бесплатных толкований в сутки</li>
              <li>настройка цен на неделю, месяц и год</li>
              <li>статистика по снам, архиву и подпискам</li>
              <li>список пользователей и активных подписок</li>
              <li>управление публикацией анонимных снов</li>
            </ul>
          </div>

          <div
            style={{
              display: 'grid',
              gap: '18px',
            }}
          >
            <div
              style={{
                border: '1px solid rgba(70, 52, 32, 0.22)',
                padding: '20px',
                background: 'rgba(255, 252, 245, 0.24)',
              }}
            >
              <p style={{ margin: '0 0 8px', fontSize: '18px' }}>Настройки</p>
              <p style={{ margin: 0, opacity: '0.78' }}>
                Здесь позже появятся лимиты, режимы публикации и общие параметры
                проекта.
              </p>
            </div>

            <div
              style={{
                border: '1px solid rgba(70, 52, 32, 0.22)',
                padding: '20px',
                background: 'rgba(255, 252, 245, 0.24)',
              }}
            >
              <p style={{ margin: '0 0 8px', fontSize: '18px' }}>Тарифы</p>
              <p style={{ margin: 0, opacity: '0.78' }}>
                Здесь будут редактироваться стоимость недели, месяца и года без
                правки кода.
              </p>
            </div>

            <div
              style={{
                border: '1px solid rgba(70, 52, 32, 0.22)',
                padding: '20px',
                background: 'rgba(255, 252, 245, 0.24)',
              }}
            >
              <p style={{ margin: '0 0 8px', fontSize: '18px' }}>Статистика</p>
              <p style={{ margin: 0, opacity: '0.78' }}>
                Здесь потом будут видны новые сны, активность гостей, подписки и
                рост архива.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '28px',
              fontSize: '15px',
              lineHeight: '1.75',
              opacity: '0.8',
            }}
          >
            <p style={{ marginBottom: '10px' }}>
              Пока это заготовка панели управления, но именно отсюда потом будет
              удобно управлять всем сервисом.
            </p>

            <Link
              href="/pricing"
              style={{
                color: 'inherit',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(70, 52, 32, 0.35)',
                paddingBottom: '1px',
              }}
            >
              Посмотреть тарифы
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}