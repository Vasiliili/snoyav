import Link from 'next/link';

export const metadata = {
  title: 'Вход',
};

export default function LoginPage() {
  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div style={{ maxWidth: '620px', margin: '0 auto 20px' }}>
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
            maxWidth: '620px',
            margin: '40px auto 0',
            lineHeight: '1.8',
            fontSize: '17px',
          }}
        >
          <p style={{ marginBottom: '28px' }}>
            Войти в кабинет можно через привычную учётную запись. После первого
            входа кабинет создастся сам, и сны начнут собираться в личный
            дневник.
          </p>

          <div
            style={{
              border: '1px solid rgba(70, 52, 32, 0.28)',
              padding: '24px',
              background: 'rgba(255, 252, 245, 0.36)',
              boxShadow: 'inset 0 0 0 1px rgba(120, 95, 65, 0.08)',
            }}
          >
            <button
              type="button"
              style={{
                width: '100%',
                border: '1px solid rgba(70, 52, 32, 0.35)',
                background: 'transparent',
                color: 'inherit',
                padding: '14px 18px',
                cursor: 'pointer',
                fontSize: '16px',
                marginBottom: '14px',
              }}
            >
              Войти через Google
            </button>

            <button
              type="button"
              style={{
                width: '100%',
                border: '1px solid rgba(70, 52, 32, 0.35)',
                background: 'transparent',
                color: 'inherit',
                padding: '14px 18px',
                cursor: 'pointer',
                fontSize: '16px',
                marginBottom: '14px',
              }}
            >
              Войти через Яндекс
            </button>

            <button
              type="button"
              style={{
                width: '100%',
                border: '1px solid rgba(70, 52, 32, 0.35)',
                background: 'transparent',
                color: 'inherit',
                padding: '14px 18px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              Войти через VK
            </button>
          </div>

          <div
            style={{
              marginTop: '26px',
              fontSize: '15px',
              lineHeight: '1.75',
              opacity: '0.8',
            }}
          >
            <p style={{ marginBottom: '10px' }}>
              Если кабинета ещё не было, он появится после первого входа.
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