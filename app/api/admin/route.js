import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma.js';

export async function POST() {
  try {
    await prisma.followUp.deleteMany();
    await prisma.dream.deleteMany();

    return NextResponse.json({
      ok: true,
      message: 'База очищена',
    });
  } catch (error) {
    console.error('ADMIN CLEAR ERROR:', error);

    return NextResponse.json(
      { error: 'Ошибка очистки базы' },
      { status: 500 }
    );
  }
}