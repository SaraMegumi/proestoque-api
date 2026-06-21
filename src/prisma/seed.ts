import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categorias = ['Bebidas', 'Alimentos', 'Limpeza', 'Higiene', 'Outros'];

  for (const nome of categorias) {
    await prisma.categoria.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
  }

  console.log(`Seed concluído: ${categorias.length} categorias criadas/garantidas.`);
}

main()
  .catch((err) => {
    console.error('Erro ao executar o seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
