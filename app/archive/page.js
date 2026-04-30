import Link from 'next/link';
import { prisma } from '../../lib/prisma.js';

export const revalidate = 300;

const SITE_URL = 'https://snoyav.ru';
const PAGE_SIZE = 10;

export const metadata = {
  title: 'Архив снов — СНОЯВЬ',
  description:
    'Публичный архив снов и толкований. Живые рассказы, короткие отклики и страницы, в которых можно узнать что-то своё.',
  alternates: {
    canonical: `${SITE_URL}/archive`,
  },
  openGraph: {
    title: 'Архив снов — СНОЯВЬ',
    description:
      'Публичный архив снов и толкований. Живые рассказы, короткие отклики и страницы, в которых можно узнать что-то своё.',
    url: `${SITE_URL}/archive`,
    siteName: 'СНОЯВЬ',
    type: 'website',
    locale: 'ru_RU',
  },
};

const DREAM_THEME_PATTERNS = [
  {
    tag: 'страх',
    patterns: ['страх', 'страш', 'боял', 'испуг', 'ужас', 'тревог', 'кошмар'],
  },
  {
    tag: 'речь',
    patterns: ['говор', 'сказ', 'слов', 'крич', 'шепт', 'понима', 'слыш', 'голос'],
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

  const sliced = cleanText.slice(0, maxLength).trim();
  const lastSpace = sliced.lastIndexOf(' ');

  if (lastSpace > 24) {
    return `${sliced.slice(0, lastSpace).trim()}...`;
  }

  return `${sliced}...`;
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

function capitalizeFirst(text) {
  if (!text) {
    return '';
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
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

function buildCardTitle(dreamText) {
  const source = normalizeText(dreamText);

  if (!source) {
    return 'Толкование сна';
  }

  const rules = [
    {
      test: /(не могу говорить|не получается говорить|слова пута|никто не понима|не понимают|не слышат|пропал голос|нет голоса)/,
      title: 'К чему снится, что не можешь говорить и тебя не понимают',
    },
    {
      test: /(покойник|умерш|мертвец|мертв)/,
      title: 'К чему снится покойник во сне',
    },
    {
      test: /(деньг|купюр|монет|кошел|клад|золот|богатств)/,
      title: 'К чему снятся деньги во сне',
    },
    {
      test: /(зуб)/,
      title: 'К чему снятся зубы во сне',
    },
    {
      test: /(кров|ран|драк|нож|убил|убили)/,
      title: 'К чему снится кровь или тревожный сон',
    },
    {
      test: /(дом|квартир|комнат|жилищ)/,
      title: 'К чему снится дом во сне',
    },
    {
      test: /(вода|река|море|океан|озер|волна)/,
      title: 'К чему снится вода во сне',
    },
    {
      test: /(дорог|путь|машин|поезд|самолет|полет|аэропорт)/,
      title: 'К чему снится дорога или поездка',
    },
    {
      test: /(ребенк|малыш|сын|дочь|дети)/,
      title: 'К чему снятся дети во сне',
    },
    {
      test: /(кошк|кот|собак|щенок|зме|рыб|птиц)/,
      title: 'К чему снятся животные во сне',
    },
    {
      test: /(работ|начальн|коллег|офис)/,
      title: 'К чему снится работа во сне',
    },
  ];

  const matchedRule = rules.find((rule) => rule.test.test(source));

  if (matchedRule) {
    return matchedRule.title;
  }

  const tags = extractTags(dreamText).slice(0, 2);

  if (tags.length === 2) {
    return `К чему снится ${tags[0]} и ${tags[1]}`;
  }

  if (tags.length === 1) {
    return `К чему снится ${tags[0]}`;
  }

  const cleanText = dreamText.replace(/\s+/g, ' ').trim();
  const firstSentence = cleanText.split(/[.!?]/)[0]?.trim() || cleanText;

  return trimToLength(capitalizeFirst(firstSentence), 78) || 'Толкование сна';
}

function buildCardHook(dreamText, interpretationText) {
  const source = normalizeText(dreamText);

  if (!source) {
    return 'Иногда один короткий сон цепляет сильнее длинного рассказа.';
  }

  const hooks = [
    {
      test: /(не могу говорить|не получается говорить|слова пута|никто не понима|не понимают|не слышат|пропал голос|нет голоса)/,
      text: 'Сон про застрявшие слова, внутренний зажим и то место, где человека будто перестают слышать.',
    },
    {
      test: /(покойник|умерш|мертвец|мертв)/,
      text: 'Такие сны редко забываются: в них почти всегда есть чувство незакрытого разговора или тянущей памяти.',
    },
    {
      test: /(деньг|купюр|монет|кошел|клад|золот|богатств)/,
      text: 'Не только про деньги: чаще это про ценность, тревогу за своё и неожиданную перемену в жизни.',
    },
    {
      test: /(зуб)/,
      text: 'Один из самых цепких образов во сне — про уязвимость, перемены и внутреннее напряжение.',
    },
    {
      test: /(вода|река|море|океан|озер|волна)/,
      text: 'Вода во сне почти всегда тянет за собой чувство: тревогу, очищение, глубину или то, что выходит наружу.',
    },
    {
      test: /(дом|квартир|комнат|жилищ)/,
      text: 'Дом во сне редко бывает просто домом — чаще это про своё состояние, границы и то, что происходит внутри.',
    },
    {
      test: /(дорог|путь|машин|поезд|самолет|полет|аэропорт)/,
      text: 'Сны про дорогу часто появляются там, где жизнь уже сдвинулась, но человек ещё не понял — куда именно.',
    },
    {
      test: /(кошк|кот|собак|щенок|зме|рыб|птиц)/,
      text: 'Животные во сне нередко показывают не слова, а чистое чувство — то, что человек замечает не сразу.',
    },
    {
      test: /(работ|начальн|коллег|офис)/,
      text: 'Такой сон цепляет не сюжетом, а напряжением: что-то давит, требует ответа или давно сидит внутри.',
    },
  ];

  const matchedHook = hooks.find((item) => item.test.test(source));

  if (matchedHook) {
    return matchedHook.text;
  }

  const shortInterpretation = shortenText(interpretationText, 120);

  if (shortInterpretation) {
    return trimToLength(shortInterpretation, 130);
  }

  return 'Иногда смысл сна прячется не в событии, а в том, какое чувство после него остаётся.';
}

function buildDreamWhere(activeTag, query) {
  const where = {
    isPublic: true,
  };

  const cleanQuery =
    typeof query === 'string' && query.trim() ? query.trim() : '';

  if (cleanQuery) {
    where.OR = [
      {
        title: {
          contains: cleanQuery,
          mode: 'insensitive',
        },
      },
      {
        dreamText: {
          contains: cleanQuery,
          mode: 'insensitive',
        },
      },
      {
        interpretation: {
          contains: cleanQuery,
          mode: 'insensitive',
        },
      },
    ];
  }

  return { where, cleanQuery };
}

async function getPublicDreams({ activeTag, query, page }) {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const take = PAGE_SIZE;
  const skip = (safePage - 1) * PAGE_SIZE;

  const { where, cleanQuery } = buildDreamWhere(activeTag, query);

  const [dreams, totalMatched] = await Promise.all([
    prisma.dream.findMany({
      where,
      select: {
        id: true,
        createdAt: true,
        dreamText: true,
        interpretation: true,
        title: true,
        _count: {
          select: {
            followUps: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take,
      skip,
    }),
    prisma.dream.count({ where }),
  ]);

  let preparedDreams = dreams.map((dream) => ({
    id: dream.id,
    createdAt: dream.createdAt,
    dreamText:
      typeof dream?.dreamText === 'string' ? dream.dreamText.trim() : '',
    interpretation:
      typeof dream?.interpretation === 'string'
        ? dream.interpretation.trim()
        : '',
    title: typeof dream?.title === 'string' ? dream.title.trim() : '',
    followUpCount:
      typeof dream?._count?.followUps === 'number' ? dream._count.followUps : 0,
  }));

  if (activeTag) {
    preparedDreams = preparedDreams.filter((dream) =>
      extractTags(dream.dreamText).includes(activeTag)
    );
  }

  const totalPagesByRawQuery = Math.max(1, Math.ceil(totalMatched / PAGE_SIZE));
  const hasMore = safePage < totalPagesByRawQuery;

  return {
    dreams: preparedDreams,
    cleanQuery,
    hasMore,
    currentPage: safePage,
    totalMatched,
  };
}

function buildArchiveHref({ tag = '', q = '', page = 1 }) {
  const params = new URLSearchParams();

  if (tag) {
    params.set('tag', tag);
  }

  if (q) {
    params.set('q', q);
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  const queryString = params.toString();
  return queryString ? `/archive?${queryString}` : '/archive';
}

export default async function ArchivePage({ searchParams }) {
  const resolvedSearchParams = await searchParams;

  const activeTag =
    typeof resolvedSearchParams?.tag === 'string'
      ? resolvedSearchParams.tag.trim()
      : '';

  const rawQuery =
    typeof resolvedSearchParams?.q === 'string'
      ? resolvedSearchParams.q.trim()
      : '';

  const parsedPage = Number.parseInt(
    typeof resolvedSearchParams?.page === 'string'
      ? resolvedSearchParams.page
      : '1',
    10
  );

  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const {
    dreams,
    cleanQuery,
    hasMore,
    totalMatched,
  } = await getPublicDreams({
    activeTag,
    query: rawQuery,
    page: currentPage,
  });

  const shownDreams = dreams.length;
  const hasSearch = Boolean(cleanQuery);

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

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '18px auto 0',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: '0 0 10px',
              color: '#2f2218',
              fontSize: '16px',
              lineHeight: '1.75',
            }}
          >
            {hasSearch
              ? `По запросу «${cleanQuery}» найдено ${totalMatched} ${
                  totalMatched === 1
                    ? 'совпадение'
                    : totalMatched >= 2 && totalMatched <= 4
                    ? 'совпадения'
                    : 'совпадений'
                }.`
              : activeTag
              ? `По тегу #${activeTag} сейчас видно ${shownDreams} ${
                  shownDreams === 1
                    ? 'страница'
                    : shownDreams >= 2 && shownDreams <= 4
                    ? 'страницы'
                    : 'страниц'
                }. Иногда один и тот же образ у разных людей открывается совсем по-разному.`
              : `Сейчас в архиве ${totalMatched} ${
                  totalMatched === 1
                    ? 'страница'
                    : totalMatched >= 2 && totalMatched <= 4
                    ? 'страницы'
                    : 'страниц'
                } со снами и откликами. Где-то узнаешь себя сразу, а где-то смысл цепляет только со второй строки.`}
          </p>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '760px',
            margin: '20px auto 0',
          }}
        >
          <form
            action="/archive"
            method="get"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '14px',
              borderRadius: '16px',
              border: '1px solid rgba(72, 48, 24, 0.14)',
              background: 'rgba(255,255,255,0.10)',
            }}
          >
            {activeTag ? <input type="hidden" name="tag" value={activeTag} /> : null}

            <input
              type="text"
              name="q"
              defaultValue={cleanQuery}
              placeholder="Поиск по снам, толкованиям и заголовкам..."
              style={{
                flex: '1 1 360px',
                minWidth: '260px',
                maxWidth: '520px',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid rgba(72, 48, 24, 0.16)',
                background: 'rgba(255,255,255,0.88)',
                color: '#2f2218',
                fontSize: '15px',
                lineHeight: '1.5',
                outline: 'none',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.04)',
              }}
            />

            <button
              type="submit"
              style={{
                display: 'inline-block',
                color: '#2f2218',
                fontSize: '14px',
                lineHeight: '1.5',
                padding: '10px 16px',
                borderRadius: '999px',
                border: '1px solid rgba(72, 48, 24, 0.16)',
                background: 'rgba(255,255,255,0.36)',
                cursor: 'pointer',
              }}
            >
              Найти
            </button>

            {(hasSearch || activeTag) ? (
              <Link
                href="/archive"
                style={{
                  display: 'inline-block',
                  textDecoration: 'none',
                  color: '#2f2218',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                  background: 'rgba(255,255,255,0.18)',
                }}
              >
                Сбросить
              </Link>
            ) : null}
          </form>
        </div>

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
              href={buildArchiveHref({ q: cleanQuery })}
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
              Убрать тег #{activeTag}
            </Link>
          </div>
        ) : null}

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
              {hasSearch ? (
                <>
                  По запросу «{cleanQuery}» пока ничего не найдено.
                  <br />
                  Попробуй другое слово или сбрось поиск.
                </>
              ) : activeTag ? (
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
            {dreams.map((dream) => {
              const cardTitle =
                dream.title && dream.title.trim()
                  ? dream.title
                  : buildCardTitle(dream.dreamText);

              const cardHook = buildCardHook(dream.dreamText, dream.interpretation);
              const tags = extractTags(dream.dreamText).slice(0, 4);

              return (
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

                  <h2
                    style={{
                      margin: '0 0 10px',
                      fontSize: '22px',
                      lineHeight: '1.35',
                      fontWeight: '700',
                    }}
                  >
                    <Link
                      href={`/archive/${dream.id}`}
                      style={{
                        color: '#2f2218',
                        textDecoration: 'none',
                      }}
                    >
                      {cardTitle}
                    </Link>
                  </h2>

                  <p
                    style={{
                      margin: '0 0 12px',
                      color: 'rgba(47, 34, 24, 0.82)',
                      fontSize: '15px',
                      lineHeight: '1.75',
                    }}
                  >
                    {cardHook}
                  </p>

                  <div
                    style={{
                      color: '#2f2218',
                      fontSize: '15px',
                      lineHeight: '1.8',
                      whiteSpace: 'pre-line',
                      marginBottom: '10px',
                    }}
                  >
                    {shortenText(dream.dreamText, 190) || 'Текст сна не найден.'}
                  </div>

                  <div
                    style={{
                      color: 'rgba(47, 34, 24, 0.82)',
                      fontSize: '14px',
                      lineHeight: '1.75',
                      marginBottom: '12px',
                    }}
                  >
                    {shortenText(dream.interpretation, 150) ||
                      'Отклик пока отсутствует.'}
                  </div>

                  {tags.length > 0 ? (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '12px',
                      }}
                    >
                      {tags.map((tag) => (
                        <Link
                          key={`${dream.id}-${tag}`}
                          href={buildArchiveHref({ tag, q: cleanQuery })}
                          style={{
                            textDecoration: 'none',
                            color: '#3c2819',
                            fontSize: '13px',
                            lineHeight: '1.4',
                            padding: '5px 9px',
                            borderRadius: '999px',
                            border: '1px solid rgba(72, 48, 24, 0.12)',
                            background: 'rgba(255,255,255,0.10)',
                          }}
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  ) : null}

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
              );
            })}
          </div>
        )}

        {dreams.length > 0 ? (
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              maxWidth: '760px',
              margin: '22px auto 0',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {hasMore ? (
              <Link
                href={buildArchiveHref({
                  tag: activeTag,
                  q: cleanQuery,
                  page: currentPage + 1,
                })}
                style={{
                  display: 'inline-block',
                  textDecoration: 'none',
                  color: '#2f2218',
                  fontSize: '15px',
                  lineHeight: '1.5',
                  padding: '12px 18px',
                  borderRadius: '999px',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                  background: 'rgba(255,255,255,0.16)',
                }}
              >
                Показать ещё
              </Link>
            ) : (
              <div
                style={{
                  color: 'rgba(47, 34, 24, 0.68)',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  textAlign: 'center',
                }}
              >
                Это всё, что сейчас нашлось.
              </div>
            )}
          </div>
        ) : null}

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