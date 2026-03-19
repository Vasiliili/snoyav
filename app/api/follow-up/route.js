import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const DREAMS_FILE_PATH = path.join(process.cwd(), 'data', 'dreams.json');
const MAX_FOLLOW_UPS_PER_DREAM = 2;

function normalizeDreams(rawData) {
  if (!Array.isArray(rawData)) {
    return [];
  }

  return rawData.filter((item) => item && typeof item === 'object');
}

async function ensureDreamsFile() {
  try {
    await fs.access(DREAMS_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(DREAMS_FILE_PATH), { recursive: true });
    await fs.writeFile(DREAMS_FILE_PATH, '[]', 'utf8');
  }
}

async function readDreams() {
  await ensureDreamsFile();

  try {
    const fileContent = await fs.readFile(DREAMS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(fileContent);
    return normalizeDreams(parsed);
  } catch {
    return [];
  }
}

async function writeDreams(dreams) {
  await fs.mkdir(path.dirname(DREAMS_FILE_PATH), { recursive: true });
  await fs.writeFile(
    DREAMS_FILE_PATH,
    JSON.stringify(normalizeDreams(dreams), null, 2),
    'utf8'
  );
}

function normalizeFollowUps(followUps) {
  if (!Array.isArray(followUps)) {
    return [];
  }

  return followUps
    .map((item) => ({
      question:
        typeof item?.question === 'string' ? item.question.trim() : '',
      answer: typeof item?.answer === 'string' ? item.answer.trim() : '',
    }))
    .filter((item) => item.question || item.answer)
    .slice(0, MAX_FOLLOW_UPS_PER_DREAM);
}

function buildMockFollowUpAnswer(question, dreamText, interpretation, usedCount) {
  const shortQuestion =
    question.length > 180 ? `${question.slice(0, 180)}...` : question;

  const shortDream =
    typeof dreamText === 'string' && dreamText.length > 140
      ? `${dreamText.slice(0, 140)}...`
      : dreamText || 'сон уже сохранён';

  const shortInterpretation =
    typeof interpretation === 'string' && interpretation.length > 180
      ? `${interpretation.slice(0, 180)}...`
      : interpretation || 'толкование уже дано';

  if (usedCount === 0) {
    return `В твоём вопросе слышно, что именно эта деталь не отпускает. Обычно во сне цепляется не случайное, а то, где чувство сильнее всего задержалось внутри.

Если держаться самого сна, то тут стоит смотреть не столько на буквальный образ, сколько на то, какое место он занял в общем ощущении сна. Иногда одна маленькая подробность и есть главный узел всего рассказа.

Для макета я запомнила вопрос: ${shortQuestion}

Сон: ${shortDream}

Основное толкование: ${shortInterpretation}`;
  }

  return `Тут уже можно смотреть глубже. Когда к одному и тому же сну приходит второе уточнение, значит в нём есть не просто образ, а живая зацепка, которая просит внимания.

Иногда повторный вопрос нужен не для нового смысла, а чтобы точнее назвать то, что уже чувствовалось с самого начала, но не сразу сложилось в слова.

Для макета я сохранила и это уточнение: ${shortQuestion}

Сон: ${shortDream}

Первое толкование: ${shortInterpretation}`;
}

export async function POST(request) {
  try {
    const body = await request.json();

    const dreamId =
      typeof body?.dreamId === 'string' ? body.dreamId.trim() : '';

    const question =
      typeof body?.question === 'string' ? body.question.trim() : '';

    if (!dreamId) {
      return Response.json(
        {
          error: 'Не найден сон для уточнения.',
        },
        { status: 400 }
      );
    }

    if (!question) {
      return Response.json(
        {
          error: 'Сначала напишите уточнение.',
        },
        { status: 400 }
      );
    }

    const dreams = await readDreams();
    const dreamIndex = dreams.findIndex((dream) => dream?.id === dreamId);

    if (dreamIndex === -1) {
      return Response.json(
        {
          error: 'Для этого сна не хватает данных для уточнения.',
        },
        { status: 404 }
      );
    }

    const dream = dreams[dreamIndex];
    const followUps = normalizeFollowUps(dream.followUps);

    if (followUps.length >= MAX_FOLLOW_UPS_PER_DREAM) {
      return Response.json(
        {
          error: 'Для этого сна уже использованы оба уточнения.',
        },
        { status: 400 }
      );
    }

    const answer = buildMockFollowUpAnswer(
      question,
      dream.dreamText,
      dream.interpretation,
      followUps.length
    );

    const updatedFollowUps = normalizeFollowUps([
      ...followUps,
      { question, answer },
    ]);

    const updatedDream = {
      ...dream,
      followUps: updatedFollowUps,
    };

    const updatedDreams = [...dreams];
    updatedDreams[dreamIndex] = updatedDream;

    await writeDreams(updatedDreams);

    return Response.json({
      success: true,
      answer,
      followUp: {
        question,
        answer,
      },
      followUps: updatedFollowUps,
      dreamId,
      mockMode: true,
    });
  } catch (error) {
    console.error('Ошибка /api/follow-up:', error);

    return Response.json(
      {
        error: 'Не удалось получить уточнение. Попробуйте ещё раз.',
      },
      { status: 500 }
    );
  }
}