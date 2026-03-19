import Link from 'next/link';

export const metadata = {
  title: 'Тарифы — СНОЯВЬ',
};

export default function PricingPage() {
  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <Link
            href="/"
            style={{
              color: '#4b3422',
              textDecoration: 'none',
              fontSize: '15px',
              lineHeight: '1.5',
            }}
          >
            ← На главную
          </Link>

          <div
            style={{
              color: 'rgba(47, 34, 24, 0.72)',
              fontSize: '14px',
              lineHeight: '1.5',
            }}
          >
            Полная версия СНОЯВИ
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Один спокойный тариф без лишнего выбора</p>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '28px auto 0',
            display: 'grid',
            gap: '18px',
          }}
        >
          <div
            style={{
              borderRadius: '18px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.12)',
              padding: '22px 20px',
            }}
          >
            <p
              style={{
                margin: '0 0 10px',
                fontSize: '13px',
                lineHeight: '1.5',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'rgba(47, 34, 24, 0.66)',
              }}
            >
              Подписка
            </p>

            <h2
              style={{
                margin: '0 0 12px',
                color: '#2f2218',
                fontSize: '28px',
                lineHeight: '1.25',
                fontWeight: '600',
              }}
            >
              Полная версия
            </h2>

            <p
              style={{
                margin: '0 0 18px',
                color: '#2f2218',
                fontSize: '20px',
                lineHeight: '1.4',
                fontWeight: '600',
              }}
            >
              199 ₽ на 30 дней
            </p>

            <div
              style={{
                color: '#2f2218',
                fontSize: '16px',
                lineHeight: '1.85',
                display: 'grid',
                gap: '10px',
              }}
            >
              <p style={{ margin: 0 }}>
                Это спокойное личное пространство для тех, кто хочет не просто
                рассказать сон, а собирать их вместе и возвращаться к ним позже.
              </p>

              <p style={{ margin: 0 }}>
                Здесь остаются не только сами записи, но и отклики, и уточнения,
                и постепенный узор повторяющихся слов и образов.
              </p>

              <p style={{ margin: 0 }}>
                Всё устроено просто: один тариф, один дневник, одна история
                ваших снов.
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '18px',
            }}
          >
            <p
              style={{
                margin: '0 0 10px',
                color: 'rgba(47, 34, 24, 0.66)',
                fontSize: '13px',
                lineHeight: '1.5',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Что входит в полную версию
            </p>

            <div
              style={{
                display: 'grid',
                gap: '10px',
                color: '#2f2218',
                fontSize: '15px',
                lineHeight: '1.8',
              }}
            >
              <p style={{ margin: 0 }}>— До 3 толкований в сутки</p>
              <p style={{ margin: 0 }}>— До 2 уточнений к каждому свежему сну</p>
              <p style={{ margin: 0 }}>— Личный кабинет</p>
              <p style={{ margin: 0 }}>— Личный дневник всех рассказанных снов</p>
              <p style={{ margin: 0 }}>— Поиск по своим записям</p>
              <p style={{ margin: 0 }}>
                — Наблюдение за повторяющимися словами и образами
              </p>
              <p style={{ margin: 0 }}>
                — Выбор: оставить сон только у себя или открыть в общем архиве
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '18px',
            }}
          >
            <p
              style={{
                margin: '0 0 10px',
                color: 'rgba(47, 34, 24, 0.66)',
                fontSize: '13px',
                lineHeight: '1.5',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Что остаётся в базовом режиме
            </p>

            <div
              style={{
                display: 'grid',
                gap: '10px',
                color: '#2f2218',
                fontSize: '15px',
                lineHeight: '1.8',
              }}
            >
              <p style={{ margin: 0 }}>— До 3 снов в сутки</p>
              <p style={{ margin: 0 }}>— Без уточнений</p>
              <p style={{ margin: 0 }}>— Без личного кабинета</p>
              <p style={{ margin: 0 }}>— Без дневника и поиска</p>
              <p style={{ margin: 0 }}>
                — Новые сны сохраняются в общем архиве автоматически
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '18px',
              color: '#2f2218',
              fontSize: '15px',
              lineHeight: '1.8',
            }}
          >
            <p
              style={{
                margin: '0 0 10px',
                color: 'rgba(47, 34, 24, 0.66)',
                fontSize: '13px',
                lineHeight: '1.5',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Первый вход
            </p>

            <p style={{ margin: 0 }}>
              При первом знакомстве полная версия открывается на 24 часа, чтобы
              можно было спокойно почувствовать ритм сайта, задать уточнения и
              посмотреть, как собирается личная история снов.
            </p>
          </div>

          <div
            style={{
              marginTop: '4px',
              textAlign: 'center',
            }}
          >
            <Link
              href="/register"
              className="stamp-button"
              style={{
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Открыть полную версию
            </Link>

            <p
              style={{
                margin: '14px 0 0',
                color: 'rgba(47, 34, 24, 0.72)',
                fontSize: '14px',
                lineHeight: '1.7',
              }}
            >
              Один тариф. Без спешки и без лишней путаницы.
            </p>
          </div>
        </div>

        <div className="bottom-zone">
          <Link
            href="/"
            className="stamp-button"
            style={{
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            Рассказать сон
          </Link>

          <p className="archive-note">
            Иногда достаточно просто начать собирать свои сны в одном месте.
          </p>
        </div>
      </section>
    </main>
  );
}