import { prisma } from '../../../lib/prisma';
import { INTERPRET_SYSTEM_PROMPT } from '../../../lib/prompts';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const INTERPRET_MODEL = process.env.OPENAI_INTERPRET_MODEL || 'gpt-5.1';
const MODERATION_MODEL = 'omni-moderation-latest';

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

function cleanSpaces(text) {
  return text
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
    console.error('Ошибка moderation:', error);

    return {
      flagged: false,
      shouldHideFromArchive: false,
      categories: {},
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const dreamText =
      typeof body?.dreamText === 'string' ? body.dreamText.trim() : '';
    const publishToArchive = body?.publishToArchive ?? true;
    const trialStartedAt = body?.trialStartedAt;
    const isOwner = Boolean(body?.isOwner);
    const hasGiftAccess = Boolean(body?.hasGiftAccess);

    if (!dreamText) {
      return Response.json({ error: 'Пустой сон.' }, { status: 400 });
    }

    if (!isOwner && !hasGiftAccess && trialStartedAt) {
      const since = new Date(Number(trialStartedAt));

      if (!Number.isNaN(since.getTime())) {
        const todayCount = await prisma.dream.count({
          where: {
            createdAt: {
              gte: since,
            },
          },
        });

        if (todayCount >= 3) {
          return Response.json({ limitReached: true });
        }
      }
    }

    const inputModeration = await moderateText(dreamText);
    const safeDreamText = sanitizePublicText(dreamText);

    const completion = await openai.chat.completions.create({
      model: INTERPRET_MODEL,
      temperature: 0.95,
      messages: [
        {
          role: 'system',
          content: INTERPRET_SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: dreamText,
        },
      ],
    });

    const rawInterpretation =
      completion.choices?.[0]?.message?.content?.trim() || '';

    if (!rawInterpretation) {
      return Response.json(
        { error: 'Не удалось получить толкование.' },
        { status: 500 }
      );
    }

    const outputModeration = await moderateText(rawInterpretation);
    const safeInterpretation = sanitizePublicText(rawInterpretation);

    const archiveBlocked =
      hasHardBlock(dreamText) ||
      inputModeration.shouldHideFromArchive ||
      outputModeration.shouldHideFromArchive;

    const finalIsPublic = Boolean(publishToArchive) && !archiveBlocked;

    const savedDream = await prisma.dream.create({
      data: {
        dreamText: safeDreamText || '[текст скрыт]',
        interpretation: safeInterpretation,
        isPublic: finalIsPublic,
      },
      include: {
        followUps: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    return Response.json({
      interpretation: savedDream.interpretation,
      dreamId: savedDream.id,
      followUps: savedDream.followUps,
      isPublic: savedDream.isPublic,
      moderation: {
        archiveBlocked,
        sanitized:
          safeDreamText !== dreamText ||
          safeInterpretation !== rawInterpretation,
      },
    });
  } catch (error) {
    console.error('Ошибка OpenAI / interpret:', error);
    return Response.json({ error: 'Ошибка сервера' }, { status: 500 });
  }
}