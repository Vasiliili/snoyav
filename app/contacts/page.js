import Link from 'next/link';

export const metadata = {
  title: 'Контакты — СНОЯВЬ',
};

export default function ContactsPage() {
  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '0 auto 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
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
            Контакты
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Связь с проектом</p>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '30px auto 0',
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
              color: '#2f2218',
              fontSize: '17px',
              lineHeight: '1.85',
            }}
          >
            <p style={{ margin: '0 0 14px' }}>
              Если у вас есть вопросы, мысли или предложения о проекте СНОЯВЬ,
              можно написать напрямую.
            </p>

            <p style={{ margin: 0 }}>
              Проект собирается постепенно и бережно, как собирается память о
              снах: шаг за шагом, запись за записью.
            </p>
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
              Контакт для связи
            </p>

            <div
              style={{
                display: 'grid',
                gap: '10px',
                color: '#2f2218',
                fontSize: '16px',
                lineHeight: '1.8',
              }}
            >
              <p style={{ margin: 0 }}>
                Email:{' '}
                <a
                  href="mailto:vasiljpost@gmail.com"
                  style={{
                    color: '#4b3422',
                    textDecoration: 'none',
                    borderBottom: '1px solid rgba(75, 52, 34, 0.25)',
                  }}
                >
                  vasiljpost@gmail.com
                </a>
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
              Сведения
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
              <p style={{ margin: 0 }}>В. В. Захаров</p>
              <p style={{ margin: 0 }}>Самозанятый</p>
              <p style={{ margin: 0 }}>ИНН: 23300382293</p>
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
              О проекте
            </p>

            <p style={{ margin: 0 }}>
              СНОЯВЬ — это пространство, где сон можно не только рассказать, но
              и сохранить, чтобы со временем в записях начали проступать
              повторяющиеся образы, чувства и внутренние связи.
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
            Иногда важный разговор начинается с одного рассказанного сна.
          </p>
        </div>
      </section>
    </main>
  );
}