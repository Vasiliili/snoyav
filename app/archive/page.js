import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';

export const metadata = {
  title: 'Архив снов — СНОЯВЬ',
};

const DREAMS_FILE_PATH = path.join(process.cwd(), 'data', 'dreams.json');

async function readDreams() {
  try {
    const fileContent = await fs.readFile(DREAMS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(fileContent);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function getDreamId(dream, index, total) {
  if (dream?.id && typeof dream.id === 'string') {
    return dream.id;
  }

  const originalIndex = total - index;
  return `son-${String(originalIndex).padStart(4, '0')}`;
}

function getDreamNumber(id) {
  if (!id || typeof id !== 'string') {
    return '';
  }

  return id.replace('son-', '');
}

function formatDreamDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') {
    return 'Дата не указана';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function shortenText(text, maxLength = 240) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  const cleanText = text.replace(/\s+/g, ' ').trim();

  if (cleanText.length <= maxLength) {
    return cleanText;
  }

  return `${cleanText.slice(0, maxLength).trim()}...`;
}

async function getPublicDreams() {
  const dreams = await readDreams();

  return dreams
    .filter((dream) => dream?.isPublic === true)
    .slice()
    .reverse()
    .map((dream, index, array) => ({
      id: getDreamId(dream, index, array.length),
      createdAt: typeof dream?.createdAt === 'string' ? dream.createdAt : '',
      dreamText:
        typeof dream?.dreamText === 'string' ? dream.dreamText.trim() : '',
      interpretation:
        typeof dream?.interpretation === 'string'
          ? dream.interpretation.trim()
          : '',
      followUps: Array.isArray(dream?.followUps) ? dream.followUps : [],
    }));
}

export default async function ArchivePage() {
  const dreams = await getPublicDreams();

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
            Публичные рассказы о снах
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Архив открытых снов</p>

        {dreams.length === 0 ? (
          <div className="interpretation-block" style={{ marginTop: '26px' }}>
            <div className="interpretation-separator" />

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                maxWidth: '680px',
                margin: '0 auto',
                textAlign: 'center',
                color: '#2f2218',
                fontSize: '17px',
                lineHeight: '1.9',
              }}
            >
              Здесь пока тихо.
              <br />
              Первый открытый сон появится, когда кто-то решит оставить его в
              архиве.
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gap: '18px',
              maxWidth: '760px',
              margin: '28px auto 0',
            }}
          >
            {dreams.map((dream) => {
              const followUpCount = Array.isArray(dream.followUps)
                ? dream.followUps.length
                : 0;

              return (
                <article
                  key={dream.id}
                  style={{
                    borderRadius: '16px',
                    border: '1px solid rgba(72, 48, 24, 0.14)',
                    background: 'rgba(255,255,255,0.12)',
                    padding: '18px 18px 16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '14px',
                      flexWrap: 'wrap',
                      marginBottom: '10px',
                    }}
                  >
                    <div
                      style={{
                        color: 'rgba(47, 34, 24, 0.68)',
                        fontSize: '13px',
                        lineHeight: '1.5',
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Сон № {getDreamNumber(dream.id) || '—'}
                    </div>

                    <div
                      style={{
                        color: 'rgba(47, 34, 24, 0.68)',
                        fontSize: '13px',
                        lineHeight: '1.5',
                      }}
                    >
                      {formatDreamDate(dream.createdAt)}
                    </div>
                  </div>

                  <div
                    style={{
                      color: '#2f2218',
                      fontSize: '17px',
                      lineHeight: '1.85',
                      whiteSpace: 'pre-line',
                      marginBottom: '12px',
                    }}
                  >
                    {shortenText(dream.dreamText, 260) || 'Текст сна не найден.'}
                  </div>

                  <div
                    style={{
                      color: 'rgba(47, 34, 24, 0.82)',
                      fontSize: '15px',
                      lineHeight: '1.8',
                      marginBottom: '14px',
                    }}
                  >
                    {shortenText(dream.interpretation, 220) ||
                      'Отклик пока отсутствует.'}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div
                      style={{
                        color: 'rgba(47, 34, 24, 0.68)',
                        fontSize: '13px',
                        lineHeight: '1.5',
                      }}
                    >
                      {followUpCount > 0
                        ? `Продолжений разговора: ${followUpCount}`
                        : 'Без уточнений'}
                    </div>

                    <Link
                      href={`/archive/${dream.id}`}
                      style={{
                        display: 'inline-block',
                        textDecoration: 'none',
                        color: '#2f2218',
                        fontSize: '14px',
                        lineHeight: '1.5',
                        padding: '8px 14px',
                        borderRadius: '999px',
                        border: '1px solid rgba(72, 48, 24, 0.16)',
                        background: 'rgba(255,255,255,0.14)',
                      }}
                    >
                      Открыть сон
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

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
            Иногда чужой сон тоже отзывается чем-то знакомым.
          </p>
        </div>
      </section>
    </main>
  );
}