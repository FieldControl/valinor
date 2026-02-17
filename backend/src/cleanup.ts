/**
 * Script para limpar/deletar o banco de dados
 * Uso: ts-node src/cleanup.ts
 * Ou: npm run db:cleanup
 */

import 'dotenv/config';
import { unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { resolve } from 'path';

async function cleanup() {
  const dbPath = process.env.DATABASE_PATH || './database.sqlite';
  const absolutePath = resolve(process.cwd(), dbPath);

  try {
    if (existsSync(absolutePath)) {
      await unlink(absolutePath);
      console.log(`✅ Banco de dados removido: ${absolutePath}`);
    } else {
      console.log(`ℹ️  Arquivo não encontrado: ${absolutePath}`);
    }
  } catch (error) {
    console.error('❌ Erro ao deletar banco de dados:', error);
    process.exit(1);
  }
}

cleanup().then(() => {
  console.log('🎉 Cleanup concluído!');
  process.exit(0);
});
