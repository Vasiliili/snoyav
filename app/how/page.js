import Link from 'next/link';

export const metadata = {
  title: 'Как это работает — СНОЯВЬ',
};

export default function HowPage() {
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
            Как устроен разговор со сном
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Как это работает</p>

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
              Сначала
            </p>

            <div
              style={{
                color: '#2f2218',
                fontSize: '17px',
                lineHeight: '1.9',
              }}
            >
              Проснувшись, не спешите открывать глаза. Сначала попробуйте
              вспомнить сон.
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '20px 18px',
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
              Шаг первый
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
                Расскажите сон как помнится: без старания сделать его красивее
                или понятнее.
              </p>

              <p style={{ margin: 0 }}>
                Иногда важнее всего не сюжет, а мелочь: чей-то голос, чувство
                тревоги, странный дом, вода, темнота, стыд, облегчение или
                тишина после пробуждения.
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '20px 18px',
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
              Шаг второй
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
                После рассказа приходит отклик — не сухой разбор, а живой ответ
                по смыслу сна и его внутреннему чувству.
              </p>

              <p style={{ margin: 0 }}>
                Это не предсказание и не приговор. Иногда сон не предупреждает,
                а просто тихо показывает, что в душе давно просится наружу.
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '20px 18px',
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
              Шаг третий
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
                Если в сне осталось что-то неясное, можно задать ещё до двух
                коротких уточнений именно по этому свежему рассказу.
              </p>

              <p style={{ margin: 0 }}>
                Так возникает не просто ответ, а небольшой разговор, в котором
                смысл проступает мягче и точнее.
              </p>
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
              padding: '20px 18px',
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
              Дальше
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
                Некоторые сны можно оставить в общем архиве, а некоторые —
                сохранить только для себя.
              </p>

              <p style={{ margin: 0 }}>
                Когда записи собираются вместе, в них начинает проступать
                повторение слов, образов, тревог и надежд. Так сон перестаёт
                быть случайной ночной тенью и становится частью живой внутренней
                истории.
              </p>
            </div>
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
            Иногда смысл сна приходит не сразу, а только когда его спокойно
            расскажешь.
          </p>
        </div>
      </section>
    </main>
  );
}