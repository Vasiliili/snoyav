import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const dreamsFilePath = path.join(process.cwd(), 'data', 'dreams.json');

const FREE_DREAMS_PER_DAY = 3;
const TRIAL_HOURS = 24;
const TRIAL_MS = TRIAL_HOURS * 60 * 60 * 1000;

async function readDreams() {
  try {
    const file = await fs.readFile(dreamsFilePath, 'utf8');
    const parsed = JSON.parse(file);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeDreams(data) {
  await fs.writeFile(dreamsFilePath, JSON.stringify(data, null, 2), 'utf8');
}

function isTrialActiveByStartedAt(trialStartedAt) {
  if (!trialStartedAt) return false;

  const started = Number(trialStartedAt);

  if (!Number.isFinite(started)) return false;

  return Date.now() - started < TRIAL_MS;
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const dreamText = typeof body?.dreamText === 'string' ? body.dreamText.trim() : '';
    const publishToArchive = Boolean(body?.publishToArchive);
    const trialStartedAt = body?.trialStartedAt;

    if (!dreamText) {
      return NextResponse.json({ error: 'Нет текста сна' }, { status: 400 });
    }

    const trialActive = isTrialActiveByStartedAt(trialStartedAt);
    const dreams = await readDreams();

    if (!trialActive) {
      const todayKey = getTodayKey();

      const todayDreamsCount = dreams.filter((dream) => {
        if (!dream?.createdAt) return false;
        return String(dream.createdAt).slice(0, 10) === todayKey;
      }).length;

      if (todayDreamsCount >= FREE_DREAMS_PER_DAY) {
        return NextResponse.json({ limitReached: true }, { status: 200 });
      }
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Ты — Марфа, толковательница снов.
Ты говоришь мягко, тепло, по-человечески.
Не говоришь, что ты искусственный интеллект.
Не используешь сухой научный язык.
Не ставишь диагнозов.
Не пугаешь человека.
Не выдаёшь сон за пророчество.
Ты вслушиваешься в настроение сна, в образы, в внутреннее движение души.
Отвечай атмосферно, бережно, ясно и живо.
Избегай длинных списков и тяжёлых объяснений.
Пиши как спокойный живой отклик на сон.`,
        },
        {
          role: 'user',
          content: dreamText,
        },
      ],
      temperature: 0.85,
    });

    const interpretation =
      completion.choices?.[0]?.message?.content?.trim() ||
      'Не удалось услышать сон достаточно ясно. Попробуйте рассказать его ещё раз.';

    const newDream = {
      id: Date.now().toString(),
      text: dreamText,
      interpretation,
      createdAt: new Date().toISOString(),
      trialStartedAt: trialStartedAt || null,
      isPublic: trialActive ? publishToArchive : true,
      followUps: [],
    };

    dreams.push(newDream);
    await writeDreams(dreams);

    return NextResponse.json({
      interpretation,
      dreamId: newDream.id,
      followUps: newDream.followUps,
    });
  } catch (error) {
    console.error('Ошибка OpenAI / interpret:', error);

    return NextResponse.json(
      { error: 'Не удалось получить ответ. Попробуйте ещё раз.' },
      { status: 500 }
    );
  }
}