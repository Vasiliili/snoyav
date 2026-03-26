require('dotenv').config();

async function main() {
  console.log('Начинаю очистку базы...');

  const { prisma } = await import('../lib/prisma.js');

  const deletedFollowUps = await prisma.followUp.deleteMany({});
  console.log(`Удалено уточнений: ${deletedFollowUps.count}`);

  const deletedDreams = await prisma.dream.deleteMany({});
  console.log(`Удалено снов: ${deletedDreams.count}`);

  console.log('База очищена полностью.');
}

main()
  .catch((error) => {
    console.error('Ошибка при очистке базы:');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    try {
      const { prisma } = await import('../lib/prisma.js');
      await prisma.$disconnect();
    } catch {}
  });