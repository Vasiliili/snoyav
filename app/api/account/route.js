import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma.js';

export const dynamic = 'force-dynamic';

/* ================= НОРМАЛИЗАЦИЯ ================= */

function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';
  return text.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

/* ================= СЛОВАРЬ ТЕМ СНА ================= */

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
    tag: 'деньги и бедность',
    patterns: ['бедност', 'нищ', 'безденеж'],
  },
];

/* ================= ТЕМЫ ================= */

function findThemesInText(text) {
  const source = normalizeText(text);

  if (!source) {
    return [];
  }

  const found = [];

  for (const item of DREAM_THEME_PATTERNS) {
    const matched = item.patterns.some((pattern) => source.includes(pattern));

    if (matched && !found.includes(item.tag)) {
      found.push(item.tag);
    }
  }

  return found.slice(0, 8);
}

function collectTopThemes(texts, limit = 12, minCount = 1) {
  const counts = new Map();

  for (const text of texts) {
    const themes = findThemesInText(text);

    for (const theme of themes) {
      counts.set(theme, (counts.get(theme) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count >= minCount)
    .sort((a, b) => {
      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }

      return a[0].localeCompare(b[0], 'ru');
    })
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

/* ================= ОСНОВНОЙ API ================= */

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = normalizeText(searchParams.get('q') || '');

    const dreams = await prisma.dream.findMany({
      include: {
        followUps: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const normalizedDreams = dreams.map((dream) => {
      const dreamText =
        typeof dream?.dreamText === 'string' ? dream.dreamText.trim() : '';

      const interpretation =
        typeof dream?.interpretation === 'string'
          ? dream.interpretation.trim()
          : '';

      const followUps = Array.isArray(dream?.followUps)
        ? dream.followUps.map((item) => ({
            id: item.id,
            question: item.question || '',
            answer: item.answer || '',
            createdAt: item?.createdAt
              ? new Date(item.createdAt).toISOString()
              : '',
          }))
        : [];

      const tags = findThemesInText(dreamText);

      return {
        id: dream.id,
        dreamText,
        interpretation,
        isPublic: Boolean(dream?.isPublic),
        createdAt: dream?.createdAt
          ? new Date(dream.createdAt).toISOString()
          : '',
        tags,
        followUps,
      };
    });

    const filteredDreams = normalizedDreams.filter((dream) => {
      if (!q) return true;

      const followUpText = Array.isArray(dream.followUps)
        ? dream.followUps
            .map((item) => `${item.question || ''} ${item.answer || ''}`.trim())
            .join(' ')
        : '';

      const searchableText = normalizeText(
        `${dream.dreamText} ${dream.interpretation} ${followUpText} ${dream.tags.join(' ')}`
      );

      return searchableText.includes(q);
    });

    const dreamWords = collectTopThemes(
      filteredDreams.map((dream) => dream.dreamText)
    );

    const responseWords = collectTopThemes(
      filteredDreams.flatMap((dream) => {
        const parts = [dream.interpretation];

        if (Array.isArray(dream.followUps)) {
          for (const item of dream.followUps) {
            if (item.answer) {
              parts.push(item.answer);
            }
          }
        }

        return parts;
      })
    );

    return NextResponse.json({
      dreams: filteredDreams,
      dreamWords,
      responseWords,
    });
  } catch (error) {
    console.error('/api/account error:', error);

    return NextResponse.json(
      { error: 'Не удалось открыть дневник.' },
      { status: 500 }
    );
  }
}