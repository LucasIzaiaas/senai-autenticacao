/**
 * Cria o banco de dados manualmente (npm run db:init).
 * Não é obrigatório: o servidor já faz isso ao iniciar.
 */
const { abrirBanco, CAMINHO_PADRAO } = require('./connection');

const caminho = process.env.DB_PATH || CAMINHO_PADRAO;
const db = abrirBanco(caminho);
const { total } = db.prepare('SELECT COUNT(*) AS total FROM usuarios').get();
db.close();

console.log(`Banco pronto em: ${caminho}`);
console.log(`Usuários cadastrados: ${total}`);
