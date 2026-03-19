import Link from 'next/link';

export const metadata = {
  title: 'О проекте — СНОЯВЬ',
};

export default function AboutPage() {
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
            О проекте
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Сон — скрытая часть души.</p>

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
              СНОЯВЬ — это не сухой сервис разбора, а тихое пространство, где
              можно рассказать свой сон и услышать в ответ не схему, а живой
              отклик.
            </p>

            <p style={{ margin: '0 0 14px' }}>
              Иногда после пробуждения остаётся не сам сюжет, а чувство, будто
              сон что-то хотел сказать. Здесь можно задержать это мгновение,
              записать увиденное и попробовать уловить его смысл.
            </p>

            <p style={{ margin: '0 0 14px' }}>
              Главное в СНОЯВИ — не анализ ради анализа, а мягкий разговор со
              сном. Такой, в котором важны не только события, но и послевкусие,
              настроение, образ, который не отпускает.
            </p>

            <p style={{ margin: 0 }}>
              Один сон может быть случайной тенью утра. А когда они собираются
              вместе, в них постепенно начинает проступать свой узор.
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
              Как это устроено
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
              <p style={{ margin: 0 }}>
                — На главной странице можно рассказать сон и получить отклик
              </p>
              <p style={{ margin: 0 }}>
                — К свежему сну можно задать до двух уточнений
              </p>
              <p style={{ margin: 0 }}>
                — Публичные записи попадают в общий архив
              </p>
              <p style={{ margin: 0 }}>
                — В полной версии открывается личный дневник, поиск и
                наблюдение за словами и образами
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
              Для чего всё это
            </p>

            <p style={{ margin: 0 }}>
              Чтобы сны не исчезали бесследно утром. Чтобы к ним можно было
              возвращаться. Чтобы замечать повторения. И чтобы постепенно
              складывалась не россыпь отдельных ночей, а живая история
              внутренней жизни.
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
            Иногда достаточно просто не отпустить сон сразу после пробуждения.
          </p>
        </div>
      </section>
    </main>
  );
}