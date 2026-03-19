import { promises as fs } from 'fs';
import path from 'path';
import Link from 'next/link';

export const metadata = {
  title: 'Анализ снов',
};

const dreamsFilePath = path.join(process.cwd(), 'data', 'dreams.json');

const STOP_WORDS = new Set([
  'и',
  'в',
  'во',
  'на',
  'с',
  'со',
  'к',
  'ко',
  'у',
  'о',
  'об',
  'от',
  'до',
  'за',
  'из',
  'по',
  'под',
  'над',
  'не',
  'но',
  'а',
  'или',
  'что',
  'как',
  'это',
  'то',
  'же',
  'ли',
  'бы',
  'был',
  'была',
  'были',
  'быть',
  'я',
  'ты',
  'он',
  'она',
  'мы',
  'вы',
  'они',
  'меня',
  'мне',
  'мной',
  'тебя',
  'ему',
  'ей',
  'их',
  'его',
  'ее',
  'её',
  'себя',
  'свой',
  'своя',
  'свои',
  'свою',
  'мой',
  'моя',
  'мои',
  'мою',
  'твой',
  'твоя',
  'твои',
  'твою',
  'наш',
  'наша',
  'наши',
  'ваш',
  'ваша',
  'ваши',
  'было',
  'есть',
  'нет',
  'там',
  'тут',
  'здесь',
  'где',
  'когда',
  'потом',
  'после',
  'перед',
  'через',
  'уже',
  'еще',
  'ещё',
  'только',
  'очень',
  'всё',
  'все',
  'если',
  'пока',
  'при',
  'без',
  'для',
  'который',
  'которая',
  'которые',
  'которое',
  'этот',
  'эта',
  'эти',
  'один',
  'одна',
  'одно',
  'два',
  'три',
]);

const THEMES = [
  {
    key: 'road',
    title: 'Дорога и перемены',
    description:
      'Сны часто возвращают вас к движению, поиску пути, смене места или внутреннему переходу.',
    words: [
      'дорога',
      'путь',
      'тропа',
      'поезд',
      'поездка',
      'машина',
      'автобус',
      'вокзал',
      'самолет',
      'самолёт',
      'метро',
      'мост',
      'перекресток',
      'перекрёсток',
      'ехать',
      'уехать',
      'приехать',
      'идти',
      'уйти',
      'вернуться',
      'возвращаться',
    ],
  },
  {
    key: 'home',
    title: 'Дом и близкое пространство',
    description:
      'Повторяется тема дома, семьи, комнат, дверей и привычного мира, где человек ищет опору или покой.',
    words: [
      'дом',
      'квартира',
      'комната',
      'дверь',
      'окно',
      'кухня',
      'кровать',
      'подъезд',
      'двор',
      'семья',
      'родные',
      'мама',
      'мать',
      'отец',
      'папа',
      'бабушка',
      'дедушка',
      'сын',
      'дочь',
      'жена',
      'муж',
    ],
  },
  {
    key: 'water',
    title: 'Вода и чувства',
    description:
      'Вода, дождь, море и глубина часто связаны с переживаниями, настроением и внутренней текучестью.',
    words: [
      'вода',
      'река',
      'море',
      'океан',
      'озеро',
      'дождь',
      'волна',
      'берег',
      'пруд',
      'ручей',
      'глубина',
      'плыть',
      'тонуть',
      'купаться',
      'плавать',
    ],
  },
  {
    key: 'fear',
    title: 'Тревога и напряжение',
    description:
      'В записях заметны мотивы опасности, погони, страха или внутреннего напряжения.',
    words: [
      'страх',
      'страшно',
      'тревога',
      'опасность',
      'бежать',
      'убегать',
      'погоня',
      'кричать',
      'темнота',
      'темный',
      'тёмный',
      'падать',
      'упасть',
      'прятаться',
      'спасаться',
      'умер',
      'смерть',
    ],
  },
  {
    key: 'people',
    title: 'Люди и отношения',
    description:
      'Сны часто строятся вокруг встреч, разговоров, знакомых лиц и эмоциональных связей.',
    words: [
      'человек',
      'люди',
      'мужчина',
      'женщина',
      'друг',
      'подруга',
      'знакомый',
      'незнакомец',
      'ребенок',
      'ребёнок',
      'ребята',
      'толпа',
      'разговор',
      'говорить',
      'обнимать',
      'ссориться',
      'встреча',
    ],
  },
  {
    key: 'money',
    title: 'Дела, деньги и заботы',
    description:
      'Повторяются земные темы: работа, нехватка, расчёт, покупки и практические вопросы.',
    words: [
      'деньги',
      'работа',
      'зарплата',
      'покупка',
      'магазин',
      'цена',
      'долг',
      'кошелек',
      'кошелёк',
      'монеты',
      'банк',
      'оплата',
      'продавец',
      'рынок',
      'дешево',
      'дёшево',
      'дорого',
    ],
  },
  {
    key: 'light',
    title: 'Свет, надежда и ясность',
    description:
      'Светлые образы могут намекать на облегчение, понимание, надежду или чувство выхода.',
    words: [
      'свет',
      'солнце',
      'небо',
      'утро',
      'рассвет',
      'звезды',
      'звёзды',
      'луна',
      'ясно',
      'тепло',
      'тёплый',
      'радость',
      'спокойно',
      'красиво',
    ],
  },
];

async function readDreams() {
  try {
    const file = await fs.readFile(dreamsFilePath, 'utf8');
    const parsed = JSON.parse(file);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^а-яёa-z0-9\s-]/gi, ' ');
}

function extractTopWords(dreams, fieldName, limit = 8) {
  const counts = new Map();

  for (const dream of dreams) {
    const text = normalizeText(dream?.[fieldName])
      .split(/\s+/)
      .map((word) => word.trim())
      .filter(Boolean);

    for (const word of text) {
      if (word.length < 4) continue;
      if (STOP_WORDS.has(word)) continue;

      counts.set(word, (counts.get(word) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'))
    .slice(0, limit);
}

function getDreamsWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'сон';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'сна';
  return 'снов';
}

function getVerbForCount(count) {
  return count === 1 ? 'записан' : 'записано';
}

function formatDate(dateValue) {
  if (!dateValue) return 'Без даты';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    if (typeof dateValue === 'string') {
      const parts = dateValue.split('-');
      if (parts.length === 3) {
        const [year, month, day] = parts;
        return `${day}.${month}.${year}`;
      }
    }
    return String(dateValue);
  }

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getDreamTimestamp(dream) {
  const rawValue = dream?.createdAt || dream?.date || '';
  const date = new Date(rawValue);
  const time = date.getTime();

  if (Number.isNaN(time)) {
    return 0;
  }

  return time;
}

function makeTitle(text, index) {
  const cleanText = String(text || '').trim();

  if (!cleanText) {
    return `Сон ${index + 1}`;
  }

  return cleanText.length > 52
    ? `${cleanText.slice(0, 52).trim()}...`
    : cleanText;
}

function getDreamStatus(dream) {
  if (dream?.isPublic === true) {
    return {
      label: '🌕 опубликован',
      color: '#4b3622',
      background: 'rgba(255,255,255,0.18)',
      border: '1px solid rgba(72, 48, 24, 0.18)',
    };
  }

  return {
    label: '🌙 личный',
    color: 'rgba(47, 34, 24, 0.82)',
    background: 'rgba(255,255,255,0.10)',
    border: '1px solid rgba(72, 48, 24, 0.14)',
  };
}

function detectMood(dream) {
  const text = `${normalizeText(dream?.text)} ${normalizeText(
    dream?.interpretation
  )}`;

  const lightWords = [
    'радость',
    'спокойно',
    'красиво',
    'свет',
    'солнце',
    'тепло',
    'уют',
    'улыбка',
    'счастье',
    'хорошо',
    'мягко',
    'приятно',
    'легко',
    'любовь',
    'добро',
  ];

  const tenseWords = [
    'страх',
    'страшно',
    'тревога',
    'опасность',
    'бежать',
    'убегать',
    'темнота',
    'тёмный',
    'темный',
    'кричать',
    'падать',
    'погоня',
    'смерть',
    'плохо',
    'тяжело',
    'тревожно',
  ];

  const movingWords = [
    'дорога',
    'путь',
    'поездка',
    'машина',
    'ехать',
    'идти',
    'мост',
    'вокзал',
    'уехать',
    'вернуться',
    'перемены',
    'движение',
  ];

  let lightScore = 0;
  let tenseScore = 0;
  let movingScore = 0;

  for (const word of lightWords) {
    if (text.includes(word)) lightScore += 1;
  }

  for (const word of tenseWords) {
    if (text.includes(word)) tenseScore += 1;
  }

  for (const word of movingWords) {
    if (text.includes(word)) movingScore += 1;
  }

  if (lightScore > tenseScore && lightScore >= movingScore && lightScore > 0) {
    return {
      label: 'светлое',
      description: 'Во сне больше мягкости, облегчения или надежды.',
    };
  }

  if (tenseScore > lightScore && tenseScore >= movingScore && tenseScore > 0) {
    return {
      label: 'напряжённое',
      description: 'Во сне чувствуется тревога, защита или внутреннее напряжение.',
    };
  }

  if (movingScore > 0) {
    return {
      label: 'в движении',
      description: 'Сон связан с дорогой, поиском пути или переменой состояния.',
    };
  }

  return {
    label: 'спокойное',
    description: 'Сон выглядит ровным и пока не тянет на себя резкую эмоцию.',
  };
}

function buildObservations({
  totalDreams,
  publicDreams,
  privateDreams,
  topDreamWords,
  topInterpretationWords,
}) {
  const observations = [];

  if (totalDreams === 0) {
    observations.push(
      'Пока в дневнике нет записей. Но как только появятся первые сны, здесь начнут проступать повторяющиеся темы и личные наблюдения.'
    );
    observations.push(
      'Анализ снов хорош тем, что он не торопит. Сначала собирается память, потом из неё начинает складываться рисунок.'
    );
    return observations;
  }

  observations.push(
    `Сейчас в дневнике ${getVerbForCount(totalDreams)} ${totalDreams} ${getDreamsWord(totalDreams)}. Это уже не случайная россыпь, а начало личной истории.`
  );

  if (totalDreams >= 2 && totalDreams <= 4) {
    observations.push(
      'Пока это самые первые следы. Но даже на таком этапе уже можно замечать, какие образы возвращаются и что чаще тревожит или притягивает внимание.'
    );
  } else if (totalDreams >= 5 && totalDreams <= 9) {
    observations.push(
      'Записей уже достаточно, чтобы видеть не отдельные эпизоды, а повторения. Дневник начинает показывать, что именно возвращается к вам снова и снова.'
    );
  } else {
    observations.push(
      'Записей уже много. Такой дневник способен показывать устойчивые внутренние темы, а не только настроение одного случайного сна.'
    );
  }

  if (publicDreams > 0 && privateDreams > 0) {
    observations.push(
      `Часть снов вынесена в архив (${publicDreams}), а часть остаётся только в личном дневнике (${privateDreams}). Это создаёт более живую и честную картину: одно вы готовы показать, другое оставляете только для себя.`
    );
  } else if (publicDreams > 0) {
    observations.push(
      'Сейчас все записи открыты для архива. Значит, дневник уже работает не только как личная память, но и как открытая коллекция ваших снов.'
    );
  } else if (privateDreams > 0) {
    observations.push(
      'Пока все записи остаются только в личном дневнике. Это спокойный режим наблюдения, когда можно собирать материал без спешки и постороннего взгляда.'
    );
  }

  if (topDreamWords.length > 0) {
    observations.push(
      `В самих снах чаще других держатся слова и образы: ${topDreamWords
        .slice(0, 3)
        .map(([word]) => word)
        .join(', ')}. Обычно именно такие повторы со временем становятся ключами к личным темам.`
    );
  }

  if (topInterpretationWords.length > 0) {
    observations.push(
      `В толкованиях чаще всплывают темы: ${topInterpretationWords
        .slice(0, 3)
        .map(([word]) => word)
        .join(', ')}. Это уже намекает, вокруг каких смыслов чаще всего строится ваше внутреннее переживание сна.`
    );
  }

  observations.push(
    'Чем дольше ведётся дневник, тем меньше он похож на список отдельных снов и тем больше — на карту повторяющихся состояний, образов и перемен.'
  );

  return observations;
}

function buildTimeFeeling(totalDreams) {
  if (totalDreams === 0) {
    return 'Сейчас это ещё пустая страница, но именно с первой записи начинается настоящая память снов.';
  }

  if (totalDreams === 1) {
    return 'Пока это один след, одна ночная история. Но даже один сон — уже начало нити.';
  }

  if (totalDreams <= 4) {
    return 'Записей пока немного, но именно на таком этапе особенно хорошо видно, какие детали хочется сохранять снова.';
  }

  if (totalDreams <= 9) {
    return 'Дневник уже начинает жить своей жизнью: отдельные записи складываются в повторяющийся узор.';
  }

  return 'У дневника уже есть глубина. Теперь он способен показывать не только отдельные сны, но и движение внутренней темы во времени.';
}

function buildAnalysisHint(totalDreams, topDreamWords, topInterpretationWords) {
  if (totalDreams === 0) {
    return 'Когда здесь появятся записи, страница начнёт замечать повторы автоматически.';
  }

  if (topDreamWords.length === 0 && topInterpretationWords.length === 0) {
    return 'Пока данных мало для устойчивых выводов, но основа для них уже собирается.';
  }

  if (topDreamWords.length > 0 && topInterpretationWords.length === 0) {
    return 'Уже видны повторяющиеся слова в самих снах. Следом начнут проявляться и более устойчивые темы толкований.';
  }

  if (topDreamWords.length === 0 && topInterpretationWords.length > 0) {
    return 'Толкования уже начинают собираться в общую тему, даже если образы в самих записях пока ещё неустойчивы.';
  }

  return 'Уже видны и повторяющиеся образы, и повторяющиеся смыслы. Это первый настоящий уровень личного анализа.';
}

function buildThemeMatches(dreams) {
  return THEMES.map((theme) => {
    let score = 0;
    const matchedWords = new Set();

    for (const dream of dreams) {
      const text = `${normalizeText(dream?.text)} ${normalizeText(
        dream?.interpretation
      )}`;

      for (const word of theme.words) {
        if (text.includes(word)) {
          score += 1;
          matchedWords.add(word);
        }
      }
    }

    return {
      ...theme,
      score,
      matchedWords: Array.from(matchedWords).slice(0, 4),
    };
  })
    .filter((theme) => theme.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ru'))
    .slice(0, 3);
}

function buildThemeIntro(totalDreams, themes) {
  if (totalDreams === 0) {
    return 'Когда в дневнике появятся записи, здесь начнут выделяться главные темы ваших снов.';
  }

  if (themes.length === 0) {
    return 'Пока дневник ещё слишком разнородный, чтобы уверенно выделить ведущие темы. Это нормально на раннем этапе.';
  }

  if (themes.length === 1) {
    return 'Уже заметна одна ведущая тема. Со временем рядом с ней могут проявиться и другие.';
  }

  return 'Уже можно выделить несколько тем, которые возвращаются чаще остальных.';
}

function getRecentDreams(dreams, limit = 3) {
  return [...dreams]
    .sort((a, b) => getDreamTimestamp(b) - getDreamTimestamp(a))
    .slice(0, limit);
}

export default async function AnalysisPage() {
  const dreams = await readDreams();

  const totalDreams = dreams.length;
  const publicDreams = dreams.filter((dream) => dream?.isPublic === true).length;
  const privateDreams = totalDreams - publicDreams;

  const topDreamWords = extractTopWords(dreams, 'text');
  const topInterpretationWords = extractTopWords(dreams, 'interpretation');
  const topThemes = buildThemeMatches(dreams);
  const recentDreams = getRecentDreams(dreams);

  const observations = buildObservations({
    totalDreams,
    publicDreams,
    privateDreams,
    topDreamWords,
    topInterpretationWords,
  });

  const timeFeeling = buildTimeFeeling(totalDreams);
  const analysisHint = buildAnalysisHint(
    totalDreams,
    topDreamWords,
    topInterpretationWords
  );
  const themeIntro = buildThemeIntro(totalDreams, topThemes);

  return (
    <main className="archive-page">
      <section className="archive-sheet">
        <div style={{ maxWidth: '620px', margin: '0 auto 20px' }}>
          <Link
            href="/account"
            style={{
              display: 'inline-block',
              textDecoration: 'none',
              color: 'inherit',
              fontSize: '15px',
              opacity: '0.75',
            }}
          >
            ← В дневник
          </Link>
        </div>

        <h1 className="archive-title">
          <span className="dream">СНО</span>
          <span className="reality">ЯВЬ</span>
        </h1>

        <p className="archive-subtitle">анализ ваших снов</p>
        <p className="archive-invite">
          Здесь не просто считаются записи. Здесь постепенно проявляется то, что
          возвращается к вам снова.
        </p>

        <div
          style={{
            maxWidth: '620px',
            margin: '40px auto 0',
            display: 'grid',
            gap: '18px',
          }}
        >
          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Краткая картина
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px',
              }}
            >
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                }}
              >
                <p
                  style={{
                    margin: '0 0 6px',
                    fontSize: '13px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: 'rgba(47, 34, 24, 0.68)',
                  }}
                >
                  Всего снов
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: '28px',
                    lineHeight: '1.2',
                    color: '#2f2218',
                  }}
                >
                  {totalDreams}
                </p>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                }}
              >
                <p
                  style={{
                    margin: '0 0 6px',
                    fontSize: '13px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: 'rgba(47, 34, 24, 0.68)',
                  }}
                >
                  В архиве
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: '28px',
                    lineHeight: '1.2',
                    color: '#2f2218',
                  }}
                >
                  {publicDreams}
                </p>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(72, 48, 24, 0.16)',
                }}
              >
                <p
                  style={{
                    margin: '0 0 6px',
                    fontSize: '13px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: 'rgba(47, 34, 24, 0.68)',
                  }}
                >
                  Личные
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: '28px',
                    lineHeight: '1.2',
                    color: '#2f2218',
                  }}
                >
                  {privateDreams}
                </p>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Движение дневника
            </h2>

            <p
              style={{
                margin: '0 0 12px',
                fontSize: '16px',
                lineHeight: '1.75',
                color: '#2f2218',
              }}
            >
              {timeFeeling}
            </p>

            <p
              style={{
                margin: 0,
                fontSize: '15px',
                lineHeight: '1.75',
                color: 'rgba(47, 34, 24, 0.82)',
              }}
            >
              {analysisHint}
            </p>
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Последние сны
            </h2>

            {recentDreams.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '16px',
                  lineHeight: '1.75',
                  color: '#2f2218',
                }}
              >
                Пока здесь пусто. Как только появятся записи, этот блок начнёт
                показывать самые свежие сны и их настроение.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                {recentDreams.map((dream, index) => {
                  const mood = detectMood(dream);
                  const status = getDreamStatus(dream);

                  return (
                    <div
                      key={dream.id || `recent-${index}`}
                      style={{
                        padding: '14px 15px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.12)',
                        border: '1px solid rgba(72, 48, 24, 0.16)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '12px',
                          alignItems: 'flex-start',
                          flexWrap: 'wrap',
                          marginBottom: '8px',
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontSize: '14px',
                            color: 'rgba(47, 34, 24, 0.72)',
                          }}
                        >
                          {formatDate(dream.createdAt || dream.date)}
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '5px 10px',
                              borderRadius: '999px',
                              fontSize: '13px',
                              lineHeight: '1.3',
                              color: status.color,
                              background: status.background,
                              border: status.border,
                            }}
                          >
                            {status.label}
                          </span>

                          <span
                            style={{
                              display: 'inline-block',
                              padding: '5px 10px',
                              borderRadius: '999px',
                              fontSize: '13px',
                              lineHeight: '1.3',
                              color: '#4b3622',
                              background: 'rgba(255,255,255,0.18)',
                              border: '1px solid rgba(72, 48, 24, 0.16)',
                            }}
                          >
                            настроение: {mood.label}
                          </span>
                        </div>
                      </div>

                      <h3
                        style={{
                          margin: '0 0 8px',
                          fontSize: '18px',
                          lineHeight: '1.4',
                          color: '#2f2218',
                        }}
                      >
                        {makeTitle(dream.text, index)}
                      </h3>

                      <p
                        style={{
                          margin: 0,
                          fontSize: '15px',
                          lineHeight: '1.75',
                          color: 'rgba(47, 34, 24, 0.82)',
                        }}
                      >
                        {mood.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Главные темы ваших снов
            </h2>

            <p
              style={{
                margin: '0 0 14px',
                fontSize: '15px',
                lineHeight: '1.75',
                color: 'rgba(47, 34, 24, 0.82)',
              }}
            >
              {themeIntro}
            </p>

            {topThemes.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '16px',
                  lineHeight: '1.75',
                  color: '#2f2218',
                }}
              >
                Пока здесь рано делать уверенные выводы. Когда записей станет
                больше, ведущие темы начнут выделяться яснее.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                {topThemes.map((theme) => (
                  <div
                    key={theme.key}
                    style={{
                      padding: '14px 15px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.12)',
                      border: '1px solid rgba(72, 48, 24, 0.16)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        marginBottom: '8px',
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: '18px',
                          lineHeight: '1.4',
                          color: '#2f2218',
                        }}
                      >
                        {theme.title}
                      </h3>

                      <span
                        style={{
                          display: 'inline-block',
                          padding: '5px 10px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          lineHeight: '1.3',
                          color: '#4b3622',
                          background: 'rgba(255,255,255,0.18)',
                          border: '1px solid rgba(72, 48, 24, 0.16)',
                        }}
                      >
                        совпадений: {theme.score}
                      </span>
                    </div>

                    <p
                      style={{
                        margin: '0 0 10px',
                        fontSize: '15px',
                        lineHeight: '1.75',
                        color: '#2f2218',
                      }}
                    >
                      {theme.description}
                    </p>

                    {theme.matchedWords.length > 0 ? (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        {theme.matchedWords.map((word) => (
                          <span
                            key={`${theme.key}-${word}`}
                            style={{
                              display: 'inline-block',
                              padding: '6px 10px',
                              borderRadius: '999px',
                              fontSize: '13px',
                              lineHeight: '1.3',
                              color: '#2f2218',
                              background: 'rgba(255,255,255,0.16)',
                              border: '1px solid rgba(72, 48, 24, 0.14)',
                            }}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Наблюдения
            </h2>

            <div style={{ display: 'grid', gap: '12px' }}>
              {observations.map((item, index) => (
                <p
                  key={`observation-${index}`}
                  style={{
                    margin: 0,
                    fontSize: '16px',
                    lineHeight: '1.75',
                    color: '#2f2218',
                  }}
                >
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Повторяющиеся слова в снах
            </h2>

            {topDreamWords.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '16px',
                  lineHeight: '1.75',
                  color: '#2f2218',
                }}
              >
                Пока мало данных. Когда снов станет больше, здесь появятся более
                ясные повторения.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                {topDreamWords.map(([word, count]) => (
                  <span
                    key={`dream-word-${word}`}
                    style={{
                      display: 'inline-block',
                      padding: '7px 11px',
                      borderRadius: '999px',
                      fontSize: '14px',
                      lineHeight: '1.3',
                      color: '#2f2218',
                      background: 'rgba(255,255,255,0.16)',
                      border: '1px solid rgba(72, 48, 24, 0.16)',
                    }}
                  >
                    {word} · {count}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div
            style={{
              padding: '18px 20px',
              border: '1px solid rgba(72, 48, 24, 0.22)',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            <h2
              style={{
                margin: '0 0 14px',
                fontSize: '22px',
                lineHeight: '1.35',
                color: '#2b2017',
              }}
            >
              Повторяющиеся слова в толкованиях
            </h2>

            {topInterpretationWords.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '16px',
                  lineHeight: '1.75',
                  color: '#2f2218',
                }}
              >
                Пока толкований недостаточно для устойчивых выводов.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                {topInterpretationWords.map(([word, count]) => (
                  <span
                    key={`interpretation-word-${word}`}
                    style={{
                      display: 'inline-block',
                      padding: '7px 11px',
                      borderRadius: '999px',
                      fontSize: '14px',
                      lineHeight: '1.3',
                      color: '#2f2218',
                      background: 'rgba(255,255,255,0.16)',
                      border: '1px solid rgba(72, 48, 24, 0.16)',
                    }}
                  >
                    {word} · {count}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}