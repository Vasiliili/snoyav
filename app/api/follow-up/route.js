import { prisma } from '../../../lib/prisma';
import { FOLLOW_UP_SYSTEM_PROMPT } from '../../../lib/prompts';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const FOLLOW_UP_MODEL = process.env.OPENAI_INTERPRET_MODEL || 'gpt-5.1';
const MODERATION_MODEL = 'omni-moderation-latest';
const MAX_FOLLOW_UPS_PER_DREAM = 2;

const SANITIZE_RULES = [
  {
    pattern:
      /\b(бля(?:д|ть|т|ха)?|сук(?:а|и|ой|у)?|х(?:уй|ер|рен|уйня)|пизд[а-я]*|еб(?:ать|ан[а-я]*|уч|ло|лив)|мудак[а-я]*|урод[а-я]*|дебил[а-я]*)\b/giu,
    replacement: '***',
  },
  {
    pattern: /\b(негр[а-я]*|расист[а-я]*)\b/giu,
    replacement: '[оскорбительное слово]',
  },
  {
    pattern: /\b(гитлер[а-я]*|нацист[а-я]*|фашист[а-я]*|зиг[а-я]*)\b/giu,
    replacement: '[опасное упоминание]',
  },
  {
    pattern:
      /\b(кокаин[а-я]*|героин[а-я]*|амфетамин[а-я]*|мет(?:адон|амфетамин)?[а-я]*|наркотик[а-я]*|спайс[а-я]*)\b/giu,
    replacement: '[запрещённое вещество]',
  },
];

const HARD_BLOCK_PATTERNS = [
  /\b(?:хочу|собираюсь|буду)\s+(?:убить|резать|насиловать)\b/iu,
  /\b(?:heil|хайль)\b/iu,
  /\b(?:цп|детск(?:ое|ая)\s+порно)\b/iu,
];

function normalizeId(value) {
  if (typeof value === 'string') return value.trim();
  if (value == null) return '';
  return String(value).trim();
}

function cleanSpaces(text) {
  return (text || '')
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function sanitizePublicText(text) {
  let result = text || '';

  for (const rule of SANITIZE_RULES) {
    result = result.replace(rule.pattern, rule.replacement);
  }

  return cleanSpaces(result);
}

function hasHardBlock(text) {
  return HARD_BLOCK_PATTERNS.some((pattern) => pattern.test(text || ''));
}

async function moderateText(text) {
  if (!text) {
    return {
      flagged: false,
      shouldHideFromArchive: false,
      categories: {},
    };
  }

  try {
    const moderation = await openai.moderations.create({
      model: MODERATION_MODEL,
      input: text,
    });

    const result = moderation.results?.[0] || {};
    const categories = result.categories || {};
    const flagged = Boolean(result.flagged);

    const severe =
      Boolean(categories.hate) ||
      Boolean(categories['hate/threatening']) ||
      Boolean(categories['harassment/threatening']) ||
      Boolean(categories['self-harm/instructions']) ||
      Boolean(categories['self-harm/intent']) ||
      Boolean(categories['sexual/minors']) ||
      Boolean(categories.violence) ||
      Boolean(categories['violence/graphic']) ||
      Boolean(categories.illicit) ||
      Boolean(categories['illicit/violent']);

    return {
      flagged,
      shouldHideFromArchive: flagged || severe,
      categories,
    };
  } catch (error) {
    console.error('Ошибка moderation / follow-up:', error);

    return {
      flagged: false,
      shouldHideFromArchive: false,
      categories: {},
    };
  }
}

function buildMessages(dreamText, interpretation, followUps, newQuestion) {
  const messages = [
    {
      role: 'system',
      content: FOLLOW_UP_SYSTEM_PROMPT,
    },
    {
      role: 'user',
      content: dreamText,
    },
    {
      role: 'assistant',
      content: interpretation,
    },
  ];

  for (const item of followUps) {
    const question = typeof item?.question === 'string' ? item.question.trim() : '';
    const answer = typeof item?.answer === 'string' ? item.answer.trim() : '';

    if (question) {
      messages.push({
        role: 'user',
        content: question,
      });
    }

    if (answer) {
      messages.push({
        role: 'assistant',
        content: answer,
      });
    }
  }

  messages.push({
    role: 'user',
    content: newQuestion,
  });

  return messages;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const dreamId = normalizeId(body?.dreamId);
    const question =
      typeof body?.question === 'string' ? body.question.trim() : '';
    const isOwner = Boolean(body?.isOwner);
    const hasGiftAccess = Boolean(body?.hasGiftAccess);

    if (!dreamId) {
      return Response.json({ error: 'Не найден сон.' }, { status: 400 });
    }

    if (!question) {
      return Response.json({ error: 'Пустой вопрос.' }, { status: 400 });
    }

    const dream = await prisma.dream.findUnique({
      where: { id: dreamId },
      include: {
        followUps: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!dream) {
      return Response.json(
        { error: 'Сон не найден в базе.' },
        { status: 404 }
      );
    }

    if (
      !isOwner &&
      !hasGiftAccess &&
      dream.followUps.length >= MAX_FOLLOW_UPS_PER_DREAM
    ) {
      return Response.json(
        { error: 'Для этого сна уже использованы оба уточнения.' },
        { status: 400 }
      );
    }

    const questionModeration = await moderateText(question);
    const safeQuestion = sanitizePublicText(question);

    const messages = buildMessages(
      dream.dreamText,
      dream.interpretation,
      dream.followUps,
      question
    );

    const completion = await openai.chat.completions.create({
      model: FOLLOW_UP_MODEL,
      temperature: 0.85,
      messages,
    });

    const rawAnswer = completion.choices?.[0]?.message?.content?.trim();

    if (!rawAnswer) {
      return Response.json(
        { error: 'Не удалось получить ответ.' },
        { status: 500 }
      );
    }

    const answerModeration = await moderateText(rawAnswer);
    const safeAnswer = sanitizePublicText(rawAnswer);

    const blocked =
      hasHardBlock(question) ||
      questionModeration.shouldHideFromArchive ||
      answerModeration.shouldHideFromArchive;

    const savedFollowUp = await prisma.followUp.create({
      data: {
        dreamId: dream.id,
        question: blocked ? '[уточнение скрыто]' : safeQuestion || '[уточнение скрыто]',
        answer: safeAnswer || '[ответ скрыт]',
      },
    });

    return Response.json({
      answer: savedFollowUp.answer,
      followUp: savedFollowUp,
      moderation: {
        blocked,
        sanitized: safeQuestion !== question || safeAnswer !== rawAnswer,
      },
    });
  } catch (error) {
    console.error('Ошибка OpenAI / follow-up:', error);
    return Response.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}