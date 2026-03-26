import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '../../../lib/prisma.js';

export const dynamic = 'force-dynamic';

const TITLE_SUFFIX = ' — толкование сна | СНОЯВЬ';
const SHARE_TITLE = 'СНОЯВЬ — между сном и явью';
const SHARE_IMAGE = '/og.jpg';
const SHARE_DESCRIPTION_FALLBACK =
  'Каждый сон — не просто картинка. Иногда это разговор с самим собой. Этот стоит услышать.';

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

const TITLE_FORMS = {
  страх: 'страхе',
  деньги: 'деньгах',
  долг: 'долге',
  мать: 'матери',
  отец: 'отце',
  родители: 'родителях',
  покойник: 'покойных',
  беременность: 'беременности',
  ребенок: 'ребенке',
  свадьба: 'свадьбе',
  кольцо: 'кольце',
  любовь: 'любви',
  бывший: 'бывшем',
  измена: 'измене',
  дом: 'доме',
  дорога: 'дороге',
  машина: 'машине',
  поезд: 'поезде',
  самолет: 'самолете',
  падение: 'падении',
  погоня: 'погоне',
  вода: 'воде',
  кровь: 'крови',
  зубы: 'зубах',
  смерть: 'смерти',
  кладбище: 'кладбище',
  змея: 'змее',
  собака: 'собаке',
  кошка: 'кошке',
  птица: 'птице',
  рыба: 'рыбе',
  огонь: 'огне',
  лес: 'лесе',
  работа: 'работе',
  школа: 'школе',
  больница: 'больнице',
  голый: 'наготе',
  стыд: 'стыде',
  тюрьма: 'тюрьме',
  драка: 'драке',
  праздник: 'празднике',
  бедность: 'бедности',
};

async function getDreamById(id) {
  if (!id || typeof id !== 'string') {
    return null;
  }

  return prisma.dream.findUnique({
    where: { id },
    include: {
      followUps: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  });
}

function normalizeText(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text.replace(/\s+/g, ' ').trim();
}

function normalizeForSearch(text) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function trimToLength(text, maxLength) {
  if (!text || text.length <= maxLength) {
    return text;
  }

  const sliced = text.slice(0, maxLength).trim();
  const lastSpace = sliced.lastIndexOf(' ');

  if (lastSpace > 24) {
    return `${sliced.slice(0, lastSpace).trim()}…`;
  }

  return `${sliced}…`;
}

function formatDreamDate(dateValue) {
  if (!dateValue) {
    return '';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function getDreamNumber(id) {
  if (!id || typeof id !== 'string') {
    return '';
  }

  return id.slice(-4).toUpperCase();
}

function shortenText(text, maxLength = 240) {
  const cleanText = normalizeText(text);

  if (!cleanText) {
    return '';
  }

  if (cleanText.length <= maxLength) {
    return cleanText;
  }

  return `${cleanText.slice(0, maxLength).trim()}...`;
}

function capitalizeFirst(text) {
  if (!text) {
    return '';
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
}

function extractTagsFromText(text) {
  const source = normalizeForSearch(text);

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

  return tags;
}

function extractTagsFromDream(dreamText, interpretationText, followUps) {
  const parts = [dreamText, interpretationText];

  if (Array.isArray(followUps)) {
    for (const item of followUps) {
      if (item?.question) {
        parts.push(item.question);
      }

      if (item?.answer) {
        parts.push(item.answer);
      }
    }
  }

  const combined = parts.filter(Boolean).join(' ');
  return extractTagsFromText(combined).slice(0, 8);
}

function buildFallbackTitleFromDream(dreamText) {
  const clean = normalizeText(dreamText);

  if (!clean) {
    return 'Сон из архива СНОЯВЬ';
  }

  const firstSentence = clean.split(/[.!?]/)[0]?.trim() || clean;
  const shortSentence = trimToLength(firstSentence, 72);

  if (!shortSentence) {
    return 'Сон из архива СНОЯВЬ';
  }

  return capitalizeFirst(shortSentence);
}

function buildReadableTitle(tags, dreamText) {
  const titleTags = tags
    .map((tag) => TITLE_FORMS[tag] || '')
    .filter(Boolean)
    .slice(0, 3);

  if (titleTags.length >= 3) {
    return `Сон о ${titleTags[0]}, ${titleTags[1]} и ${titleTags[2]}`;
  }

  if (titleTags.length === 2) {
    return `Сон о ${titleTags[0]} и ${titleTags[1]}`;
  }

  if (titleTags.length === 1) {
    return `Сон о ${titleTags[0]}`;
  }

  return buildFallbackTitleFromDream(dreamText);
}

function buildSeoH1(dreamText, interpretationText, followUps) {
  const tags = extractTagsFromDream(dreamText, interpretationText, followUps);
  return capitalizeFirst(buildReadableTitle(tags, dreamText));
}

function buildSeoTitle(h1) {
  const maxMainLength = 65 - TITLE_SUFFIX.length;
  const main = trimToLength(h1, maxMainLength);
  return `${main}${TITLE_SUFFIX}`;
}

function buildSeoDescription(dreamText) {
  const short = shortenText(dreamText, 110);
  return trimToLength(
    `Во сне человек видел: ${short}. Ниже — текст сна и толкование Марфы.`,
    155
  );
}

function buildShareDescription(dreamText) {
  const short = shortenText(dreamText, 95);

  if (!short) {
    return SHARE_DESCRIPTION_FALLBACK;
  }

  return trimToLength(
    `Во сне было так: ${short}. Иногда это разговор с самим собой. Этот сон стоит услышать.`,
    190
  );
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const dream = await getDreamById(id);

  if (!dream || dream.isPublic !== true) {
    return {
      title: 'Сон не найден — СНОЯВЬ',
      description: 'Страница сна недоступна.',
    };
  }

  const dreamText =
    typeof dream?.dreamText === 'string' && dream.dreamText.trim()
      ? dream.dreamText.trim()
      : '';

  const interpretationText =
    typeof dream?.interpretation === 'string' && dream.interpretation.trim()
      ? dream.interpretation.trim()
      : '';

  const followUps = Array.isArray(dream?.followUps) ? dream.followUps : [];

  const h1 = buildSeoH1(dreamText, interpretationText, followUps);
  const description = buildSeoDescription(dreamText);
  const shareDescription = buildShareDescription(dreamText);

  return {
    title: buildSeoTitle(h1),
    description,
    alternates: {
      canonical: `/archive/${dream.id}`,
    },
    openGraph: {
      title: SHARE_TITLE,
      description: shareDescription,
      type: 'article',
      locale: 'ru_RU',
      url: `/archive/${dream.id}`,
      siteName: 'СНОЯВЬ',
      images: [
        {
          url: SHARE_IMAGE,
          width: 1200,
          height: 630,
          alt: 'СНОЯВЬ — между сном и явью',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SHARE_TITLE,
      description: shareDescription,
      images: [SHARE_IMAGE],
    },
  };
}

export default async function DreamPage({ params }) {
  const { id } = await params;
  const dream = await getDreamById(id);

  if (!dream || dream.isPublic !== true) {
    notFound();
  }

  const dreamText = dream.dreamText || 'Текст сна не найден.';
  const interpretationText =
    dream.interpretation || 'Ответ Марфы пока не найден.';
  const followUps = Array.isArray(dream.followUps) ? dream.followUps : [];

  const dreamNumber = getDreamNumber(dream.id);
  const dreamDate = formatDreamDate(dream.createdAt);
  const h1 = buildSeoH1(dreamText, interpretationText, followUps);
  const tags = extractTagsFromDream(dreamText, interpretationText, followUps);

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
            href="/archive"
            style={{
              color: '#4b3422',
              textDecoration: 'none',
              fontSize: '15px',
              lineHeight: '1.5',
            }}
          >
            ← Назад в архив
          </Link>

          <div
            style={{
              color: 'rgba(47, 34, 24, 0.72)',
              fontSize: '14px',
              lineHeight: '1.5',
            }}
          >
            Отдельная страница сна
          </div>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">между сном и явью</p>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '720px',
            margin: '26px auto 0',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              marginBottom: '18px',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                margin: '0 0 10px',
                fontSize: 'clamp(24px, 4vw, 34px)',
                lineHeight: '1.3',
                color: '#2f2218',
                fontWeight: '700',
              }}
            >
              {h1}
            </h2>

            <p
              style={{
                margin: 0,
                color: 'rgba(47, 34, 24, 0.72)',
                fontSize: '14px',
                lineHeight: '1.6',
              }}
            >
              Сон №{dreamNumber || '—'} {dreamDate ? `— ${dreamDate}` : ''}
            </p>
          </div>

          {tags.length > 0 ? (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}
            >
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/archive?tag=${encodeURIComponent(tag)}`}
                  style={{
                    display: 'inline-block',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    border: '1px solid rgba(72, 48, 24, 0.14)',
                    background: 'rgba(255,255,255,0.12)',
                    color: '#2f2218',
                    fontSize: '13px',
                    lineHeight: '1.4',
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          ) : null}

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.12)',
              padding: '18px 18px 16px',
              marginBottom: '18px',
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
              Сон
            </p>

            <div
              style={{
                color: '#2f2218',
                fontSize: '17px',
                lineHeight: '1.9',
                whiteSpace: 'pre-line',
              }}
            >
              {dreamText}
            </div>
          </div>

          <div
            style={{
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.12)',
              padding: '18px 18px 16px',
              marginBottom: followUps.length > 0 ? '18px' : '0',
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
              Толкование
            </p>

            <div
              style={{
                color: 'rgba(47, 34, 24, 0.9)',
                fontSize: '16px',
                lineHeight: '1.85',
                whiteSpace: 'pre-line',
              }}
            >
              {interpretationText}
            </div>
          </div>

          {followUps.length > 0 ? (
            <div
              style={{
                borderRadius: '16px',
                border: '1px solid rgba(72, 48, 24, 0.14)',
                background: 'rgba(255,255,255,0.12)',
                padding: '18px 18px 16px',
              }}
            >
              <p
                style={{
                  margin: '0 0 12px',
                  color: 'rgba(47, 34, 24, 0.66)',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                Продолжение разговора
              </p>

              <div
                style={{
                  display: 'grid',
                  gap: '12px',
                }}
              >
                {followUps.map((item, index) => (
                  <div
                    key={`dream-follow-up-${dream.id}-${index}`}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: '1px solid rgba(72, 48, 24, 0.12)',
                      background: 'rgba(255,255,255,0.10)',
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 8px',
                        color: '#2f2218',
                        fontSize: '14px',
                        lineHeight: '1.7',
                      }}
                    >
                      <strong>Уточнение:</strong>{' '}
                      {item.question || 'Вопрос не указан.'}
                    </p>

                    <p
                      style={{
                        margin: 0,
                        color: 'rgba(47, 34, 24, 0.88)',
                        fontSize: '14px',
                        lineHeight: '1.8',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {item.answer || 'Ответ пока отсутствует.'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="bottom-zone">
          <Link
            href="/archive"
            className="stamp-button"
            style={{
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            В архив
          </Link>

          <p className="archive-note">
            Иногда один сон раскрывается глубже, если к нему вернуться позже.
          </p>
        </div>
      </section>
    </main>
  );
}