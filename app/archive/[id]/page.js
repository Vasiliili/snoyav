import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getDreams() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'dreams.json');
    const fileContent = await fs.readFile(filePath, 'utf8');
    const dreams = JSON.parse(fileContent);

    if (!Array.isArray(dreams)) {
      return [];
    }

    return dreams;
  } catch (error) {
    console.error('Ошибка чтения dreams.json:', error);
    return [];
  }
}

function getDreamId(dream, index) {
  if (dream?.id) {
    return dream.id;
  }

  return `son-${String(index + 1).padStart(4, '0')}`;
}

async function getDreamById(id) {
  const dreams = await getDreams();

  for (let index = 0; index < dreams.length; index += 1) {
    const dream = dreams[index];
    const currentId = getDreamId(dream, index);

    if (currentId === id) {
      return dream;
    }
  }

  return null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const dream = await getDreamById(id);

  if (!dream || dream?.isPublic !== true) {
    return {
      title: 'Сон не найден',
    };
  }

  return {
    title: `Сон ${id.replace('son-', '')} — СНОЯВЬ`,
  };
}

function getDreamText(dream) {
  return (
    dream?.dream ||
    dream?.text ||
    dream?.content ||
    dream?.message ||
    dream?.input ||
    'Текст сна не найден.'
  );
}

function getInterpretationText(dream) {
  return (
    dream?.interpretation ||
    dream?.result ||
    dream?.response ||
    dream?.analysis ||
    dream?.output ||
    'Ответ Марфы пока не найден.'
  );
}

function getDreamNumber(id) {
  if (!id) {
    return '';
  }

  return id.replace('son-', '');
}

function getDreamDate(dream) {
  const rawDate = dream?.createdAt || dream?.date || dream?.time;

  if (!rawDate) {
    return '';
  }

  const parsed = new Date(rawDate);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return parsed.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getFollowUps(dream) {
  if (!Array.isArray(dream?.followUps)) {
    return [];
  }

  return dream.followUps;
}

export default async function DreamPage({ params }) {
  const { id } = await params;
  const dream = await getDreamById(id);

  if (!dream || dream?.isPublic !== true) {
    notFound();
  }

  const dreamText = getDreamText(dream);
  const interpretationText = getInterpretationText(dream);
  const dreamNumber = getDreamNumber(id);
  const dreamDate = getDreamDate(dream);
  const followUps = getFollowUps(dream);

  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div style={{ maxWidth: '620px', margin: '0 auto 20px' }}>
          <Link
            href="/archive"
            style={{
              display: 'inline-block',
              textDecoration: 'none',
              color: 'inherit',
              fontSize: '15px',
              opacity: '0.75',
            }}
          >
            ← Назад в архив
          </Link>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>
        <p className="archive-motto">Открытый сон из общего архива.</p>

        <div
          style={{
            maxWidth: '620px',
            margin: '28px auto 0',
            textAlign: 'center',
            fontSize: '13px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            opacity: '0.6',
          }}
        >
          Сон №{dreamNumber}
        </div>

        {dreamDate ? (
          <div
            style={{
              maxWidth: '620px',
              margin: '10px auto 0',
              textAlign: 'center',
              fontSize: '14px',
              opacity: '0.6',
            }}
          >
            {dreamDate}
          </div>
        ) : null}

        <div
          style={{
            maxWidth: '620px',
            margin: '40px auto 0',
          }}
        >
          <div
            style={{
              marginBottom: '28px',
              padding: '16px 18px',
              borderRadius: '10px',
              border: '1px solid rgba(72, 48, 24, 0.16)',
              background: 'rgba(255,255,255,0.10)',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                opacity: '0.6',
                marginBottom: '10px',
              }}
            >
              Сон
            </div>

            <div
              style={{
                whiteSpace: 'pre-wrap',
                lineHeight: '1.8',
                fontSize: '17px',
                color: '#2f2218',
              }}
            >
              {dreamText}
            </div>
          </div>

          <div
            style={{
              marginBottom: '28px',
              padding: '16px 18px',
              borderRadius: '10px',
              border: '1px solid rgba(72, 48, 24, 0.16)',
              background: 'rgba(255,255,255,0.12)',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                opacity: '0.6',
                marginBottom: '10px',
              }}
            >
              Ответ Марфы
            </div>

            <div
              style={{
                whiteSpace: 'pre-wrap',
                lineHeight: '1.8',
                fontSize: '17px',
                color: '#2f2218',
              }}
            >
              {interpretationText}
            </div>
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderRadius: '10px',
              border: '1px solid rgba(72, 48, 24, 0.16)',
              background: 'rgba(255,255,255,0.10)',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                opacity: '0.6',
                marginBottom: '10px',
              }}
            >
              Разговор с Марфой
            </div>

            {followUps.length === 0 ? (
              <div
                style={{
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.8',
                  fontSize: '16px',
                  opacity: '0.78',
                  color: '#2f2218',
                }}
              >
                К этому сну пока нет уточнений.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gap: '14px',
                }}
              >
                {followUps.map((item, index) => (
                  <div
                    key={`followup-${index}`}
                    style={{
                      padding: '14px 15px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.10)',
                      border: '1px solid rgba(72, 48, 24, 0.14)',
                    }}
                  >
                    <div
                      style={{
                        marginBottom: '8px',
                        fontSize: '14px',
                        lineHeight: '1.7',
                        color: '#2f2218',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <strong>Вопрос:</strong>{' '}
                      {item?.question || 'Вопрос не указан.'}
                    </div>

                    <div
                      style={{
                        fontSize: '15px',
                        lineHeight: '1.8',
                        color: 'rgba(47, 34, 24, 0.9)',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      <strong>Марфа:</strong>{' '}
                      {item?.answer || 'Ответ пока отсутствует.'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}