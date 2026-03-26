import Link from 'next/link';
import { prisma } from '../../lib/prisma.js';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Архив снов — СНОЯВЬ',
};

const DREAM_THEME_PATTERNS = [
  {
    tag: 'страх',
    patterns: ['страх', 'страш', 'боял', 'испуг', 'ужас', 'тревог', 'кошмар'],
  },
  {
    tag: 'деньги',
    patterns: ['деньг', 'купюр', 'монет', 'кошел', 'зарплат', 'богат', 'бедн'],
  },
  {
    tag: 'долг',
    patterns: ['долг', 'должен', 'отдава', 'кредит', 'занял', 'занима'],
  },
  {
    tag: 'мать',
    patterns: ['мать', 'мама', 'мамоч'],
  },
  {
    tag: 'отец',
    patterns: ['отец', 'папа', 'папоч'],
  },
  {
    tag: 'родители',
    patterns: ['родител'],
  },
  {
    tag: 'покойник',
    patterns: ['покойн', 'умерш', 'мертв', 'умерл', 'покойник'],
  },
  {
    tag: 'беременность',
    patterns: ['беремен'],
  },
  {
    tag: 'ребенок',
    patterns: ['ребенк', 'малыш', 'дитя', 'сын', 'дочь'],
  },
  {
    tag: 'свадьба',
    patterns: ['свадьб', 'жених', 'невест'],
  },
  {
    tag: 'кольцо',
    patterns: ['кольц'],
  },
  {
    tag: 'любовь',
    patterns: ['люб', 'целов', 'обнима', 'объят', 'нежност'],
  },
  {
    tag: 'бывший',
    patterns: ['бывш'],
  },
  {
    tag: 'измена',
    patterns: ['измен', 'предал', 'предатель', 'соперниц', 'любовниц'],
  },
  {
    tag: 'дом',
    patterns: ['дом', 'квартир', 'комнат', 'жилищ'],
  },
  {
    tag: 'дорога',
    patterns: ['дорог', 'путь', 'трасс', 'шоссе'],
  },
  {
    tag: 'машина',
    patterns: ['машин', 'авто', 'рул', 'водител'],
  },
  {
    tag: 'поезд',
    patterns: ['поезд', 'вагон', 'рельс'],
  },
  {
    tag: 'самолет',
    patterns: ['самолет', 'летел', 'полет', 'аэропорт'],
  },
  {
    tag: 'падение',
    patterns: ['падал', 'пада', 'упал', 'сорвал', 'рухнул'],
  },
  {
    tag: 'погоня',
    patterns: ['гнал', 'убегал', 'преслед', 'догоня', 'погон'],
  },
  {
    tag: 'вода',
    patterns: ['вод', 'река', 'море', 'океан', 'озер', 'волна'],
  },
  {
    tag: 'кровь',
    patterns: ['кров'],
  },
  {
    tag: 'зубы',
    patterns: ['зуб'],
  },
  {
    tag: 'смерть',
    patterns: ['смерт', 'умира', 'умер'],
  },
  {
    tag: 'кладбище',
    patterns: ['кладбищ', 'могил', 'гроб'],
  },
  {
    tag: 'змея',
    patterns: ['зме'],
  },
  {
    tag: 'собака',
    patterns: ['собак', 'щенок'],
  },
  {
    tag: 'кошка',
    patterns: ['кошк', 'кот', 'котен'],
  },
  {
    tag: 'птица',
    patterns: ['птиц', 'сова', 'ворон', 'голуб'],
  },
  {
    tag: 'рыба',
    patterns: ['рыб'],
  },
  {
    tag: 'огонь',
    patterns: ['огон', 'пожар', 'горел', 'плам'],
  },
  {
    tag: 'лес',
    patterns: ['лес', 'дерев'],
  },
  {
    tag: 'работа',
    patterns: ['работ', 'начальн', 'коллег', 'офис'],
  },
  {
    tag: 'школа',
    patterns: ['школ', 'учител', 'урок', 'класс', 'экзамен'],
  },
  {
    tag: 'больница',
    patterns: ['больниц', 'врач', 'доктор', 'операц'],
  },
  {
    tag: 'голый',
    patterns: ['голый', 'голая', 'раздет', 'без одежд'],
  },
  {
    tag: 'стыд',
    patterns: ['стыд', 'стыдно', 'позор', 'неловк'],
  },
  {
    tag: 'тюрьма',
    patterns: ['тюрьм', 'решетк', 'заключен'],
  },
  {
    tag: 'драка',
    patterns: ['драк', 'бил', 'удар', 'подрал'],
  },
  {
    tag: 'праздник',
    patterns: ['праздник', 'застол', 'гости', 'торжеств'],
  },
  {
    tag: 'бедность',
    patterns: ['бедност', 'нищ', 'безденеж'],
  },
];

function getDreamNumber(id) {
  if (!id || typeof id !== 'string') {
    return '';
  }

  return id.slice(-4).toUpperCase();
}

function formatDreamDate(dateValue) {
  if (!dateValue) {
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

function normalizeText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function extractTags(text) {
  const source = normalizeText(text);

  if (!source) {
    return [];
  }

  const tags = [];

  for (const item of DREAM_THEME_PATTERNS) {
    const matched = item.patterns.some((pattern) => source.includes(pattern));

    if (matched && !tags.includes(item.tag)) {
      tags.push(item.tag);
    }
  }

  return tags.slice(0, 8);
}

async function getPublicDreams() {
  const dreams = await prisma.dream.findMany({
    where: {
      isPublic: true,
    },
    select: {
      id: true,
      createdAt: true,
      dreamText: true,
      interpretation: true,
      _count: {
        select: {
          followUps: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return dreams.map((dream) => ({
    id: dream.id,
    createdAt: dream.createdAt,
    dreamText:
      typeof dream?.dreamText === 'string' ? dream.dreamText.trim() : '',
    interpretation:
      typeof dream?.interpretation === 'string'
        ? dream.interpretation.trim()
        : '',
    followUpCount:
      typeof dream?._count?.followUps === 'number' ? dream._count.followUps : 0,
  }));
}

export default async function ArchivePage({ searchParams }) {
  const dreams = await getPublicDreams();
  const resolvedSearchParams = await searchParams;

  const activeTag =
    typeof resolvedSearchParams?.tag === 'string'
      ? resolvedSearchParams.tag.trim()
      : '';

  const filteredDreams = activeTag
    ? dreams.filter((dream) => extractTags(dream.dreamText).includes(activeTag))
    : dreams;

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
        <p className="archive-motto">
          {activeTag ? `Архив по тегу: #${activeTag}` : 'Архив открытых снов'}
        </p>

        {activeTag ? (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '760px',
              margin: '18px auto 0',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Link
              href="/archive"
              style={{
                display: 'inline-block',
                textDecoration: 'none',
                color: '#2f2218',
                fontSize: '14px',
                lineHeight: '1.5',
                padding: '8px 14px',
                borderRadius: '999px',
                border: '1px solid rgba(72, 48, 24, 0.16)',
                background: 'rgba(255,255,255,0.12)',
              }}
            >
              Показать все сны
            </Link>
          </div>
        ) : null}

        {filteredDreams.length === 0 ? (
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
              {activeTag ? (
                <>
                  По тегу #{activeTag} пока ничего нет.
                  <br />
                  Можно вернуться и посмотреть все открытые сны.
                </>
              ) : (
                <>
                  Здесь пока тихо.
                  <br />
                  Первый открытый сон появится, когда кто-то решит оставить его
                  в архиве.
                </>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gap: '16px',
              maxWidth: '760px',
              margin: '28px auto 0',
            }}
          >
            {filteredDreams.map((dream) => (
              <article
                key={dream.id}
                style={{
                  borderRadius: '14px',
                  border: '1px solid rgba(72, 48, 24, 0.12)',
                  background: 'rgba(255,255,255,0.10)',
                  padding: '16px 16px 14px',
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
                    fontSize: '16px',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-line',
                    marginBottom: '10px',
                  }}
                >
                  {shortenText(dream.dreamText, 220) || 'Текст сна не найден.'}
                </div>

                <div
                  style={{
                    color: 'rgba(47, 34, 24, 0.82)',
                    fontSize: '14px',
                    lineHeight: '1.75',
                    marginBottom: '12px',
                  }}
                >
                  {shortenText(dream.interpretation, 180) ||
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
                    {dream.followUpCount > 0
                      ? `Продолжений разговора: ${dream.followUpCount}`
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
                      background: 'rgba(255,255,255,0.12)',
                    }}
                  >
                    Открыть сон
                  </Link>
                </div>
              </article>
            ))}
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