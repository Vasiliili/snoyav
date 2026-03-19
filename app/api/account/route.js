import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const DREAMS_FILE_PATH = path.join(process.cwd(), 'data', 'dreams.json');

const STOP_WORDS = new Set([
  'и',
  'в',
  'во',
  'не',
  'что',
  'он',
  'на',
  'я',
  'с',
  'со',
  'как',
  'а',
  'то',
  'все',
  'она',
  'так',
  'его',
  'но',
  'да',
  'ты',
  'к',
  'у',
  'же',
  'вы',
  'за',
  'бы',
  'по',
  'только',
  'ее',
  'мне',
  'было',
  'вот',
  'от',
  'меня',
  'еще',
  'нет',
  'о',
  'из',
  'ему',
  'теперь',
  'когда',
  'даже',
  'ну',
  'вдруг',
  'ли',
  'если',
  'уже',
  'или',
  'ни',
  'быть',
  'был',
  'него',
  'до',
  'вас',
  'нибудь',
  'опять',
  'уж',
  'вам',
  'ведь',
  'там',
  'потом',
  'себя',
  'ничего',
  'ей',
  'может',
  'они',
  'тут',
  'где',
  'есть',
  'надо',
  'ней',
  'для',
  'мы',
  'тебя',
  'их',
  'чем',
  'была',
  'сам',
  'чтоб',
  'без',
  'будто',
  'чего',
  'раз',
  'тоже',
  'себе',
  'под',
  'будет',
  'ж',
  'тогда',
  'кто',
  'этот',
  'того',
  'потому',
  'этого',
  'какой',
  'совсем',
  'ним',
  'здесь',
  'этом',
  'один',
  'почти',
  'мой',
  'тем',
  'чтобы',
  'нее',
  'сейчас',
  'были',
  'куда',
  'зачем',
  'всех',
  'можно',
  'при',
  'наконец',
  'два',
  'об',
  'другой',
  'хоть',
  'после',
  'над',
  'больше',
  'тот',
  'через',
  'эти',
  'нас',
  'про',
  'всего',
  'них',
  'какая',
  'много',
  'разве',
  'три',
  'эту',
  'моя',
  'впрочем',
  'хорошо',
  'свою',
  'этой',
  'перед',
  'иногда',
  'лучше',
  'чуть',
  'том',
  'нельзя',
  'такой',
  'им',
  'более',
  'всегда',
  'конечно',
  'всю',
  'между',
  'это',
  'этот',
  'эта',
  'эти',
  'тот',
  'та',
  'те',
  'тут',
  'там',
  'лишь',
  'уж',
  'ужас',
  'очень',
  'просто',
  'снова',
  'будто',
]);

async function readDreams() {
  try {
    const fileContent = await fs.readFile(DREAMS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(fileContent);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeFollowUps(followUps) {
  if (!Array.isArray(followUps)) {
    return [];
  }

  return followUps
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }

      const question =
        typeof item.question === 'string' ? item.question.trim() : '';
      const answer = typeof item.answer === 'string' ? item.answer.trim() : '';

      if (!question && !answer) {
        return null;
      }

      return { question, answer };
    })
    .filter(Boolean)
    .slice(0, 2);
}

function buildUniqueDreamId(dream, reversedIndex, usedIds) {
  const rawId =
    typeof dream?.id === 'string' && dream.id.trim() ? dream.id.trim() : '';

  if (rawId && !usedIds.has(rawId)) {
    usedIds.add(rawId);
    return rawId;
  }

  const createdAt =
    typeof dream?.createdAt === 'string' && dream.createdAt.trim()
      ? dream.createdAt.trim()
      : 'no-date';

  let attempt = 0;

  while (true) {
    const candidate =
      attempt === 0
        ? `dream-${createdAt}-${reversedIndex + 1}`
        : `dream-${createdAt}-${reversedIndex + 1}-${attempt}`;

    if (!usedIds.has(candidate)) {
      usedIds.add(candidate);
      return candidate;
    }

    attempt += 1;
  }
}

function normalizeDreamsForAccount(dreams) {
  const usedIds = new Set();

  return dreams
    .slice()
    .reverse()
    .map((dream, reversedIndex) => ({
      id: buildUniqueDreamId(dream, reversedIndex, usedIds),
      createdAt: typeof dream?.createdAt === 'string' ? dream.createdAt : '',
      dreamText:
        typeof dream?.dreamText === 'string' ? dream.dreamText.trim() : '',
      interpretation:
        typeof dream?.interpretation === 'string'
          ? dream.interpretation.trim()
          : '',
      isPublic: dream?.isPublic === true,
      followUps: normalizeFollowUps(dream?.followUps),
    }));
}

function filterDreams(dreams, query) {
  if (!query) {
    return dreams;
  }

  const normalizedQuery = query.toLowerCase();

  return dreams.filter((dream) => {
    const searchableText = [
      dream.dreamText,
      dream.interpretation,
      ...dream.followUps.flatMap((item) => [item.question, item.answer]),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

function extractTopWords(text, limit = 8) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const words = text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .match(/[а-яa-z0-9-]+/gi);

  if (!words) {
    return [];
  }

  const counts = new Map();

  for (const word of words) {
    const cleanWord = word.trim();

    if (!cleanWord) continue;
    if (cleanWord.length < 3) continue;
    if (STOP_WORDS.has(cleanWord)) continue;
    if (/^\d+$/.test(cleanWord)) continue;

    counts.set(cleanWord, (counts.get(cleanWord) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }

      return a[0].localeCompare(b[0], 'ru');
    })
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

function buildWordStats(dreams) {
  const dreamTexts = dreams.map((item) => item.dreamText).join(' ');
  const interpretationTexts = dreams
    .map((item) => {
      const followUpAnswers = item.followUps.map((f) => f.answer).join(' ');
      return `${item.interpretation} ${followUpAnswers}`;
    })
    .join(' ');

  return {
    dreamWords: extractTopWords(dreamTexts, 8),
    responseWords: extractTopWords(interpretationTexts, 8),
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = (searchParams.get('q') || '').trim();

    const allDreams = normalizeDreamsForAccount(await readDreams());
    const dreams = filterDreams(allDreams, rawQuery);
    const { dreamWords, responseWords } = buildWordStats(dreams);

    return Response.json({
      success: true,
      query: rawQuery,
      dreams,
      dreamWords,
      responseWords,
    });
  } catch (error) {
    console.error('Ошибка /api/account:', error);

    return Response.json(
      {
        error: 'Не удалось открыть дневник.',
      },
      { status: 500 }
    );
  }
}