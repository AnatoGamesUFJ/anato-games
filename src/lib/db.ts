import mysql from 'mysql2/promise';

let pool: mysql.Pool | undefined;

// O pool só é criado na primeira consulta: páginas que não usam o banco (como
// o modo treino) carregam mesmo sem DATABASE_URL, e quem precisa dele recebe
// o erro na hora de consultar.
// createPool gerencia abertura e fechamento de conexões automaticamente.
// Vital para Vercel não estourar limite de conexões do TiDB.
export function getDb(): mysql.Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("Verifique variáveis de ambiente");
  }
  pool ??= mysql.createPool(process.env.DATABASE_URL);
  return pool;
}
