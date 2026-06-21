import 'dotenv/config';
import app from './app';
import prisma from './prisma/client';

const PORT = process.env.PORT || 3333;

async function start() {
  try {
    await prisma.$connect();
    console.log('Conectado ao banco de dados.');

    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erro ao iniciar o servidor:', err);
    process.exit(1);
  }
}

start();
