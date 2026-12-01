/**
 * Conexão com o banco de dados local (SQLite).
 *
 * Usa o módulo nativo `node:sqlite` do Node.js (22.13+), então não é
 * preciso instalar nem compilar nenhum driver de banco.
 * O arquivo do banco fica em data/app.db (ou no caminho da variável DB_PATH)
 * e é criado sozinho na primeira execução, a partir de database/schema.sql.
 */
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const RAIZ = path.join(__dirname, '..', '..');
const SCHEMA = path.join(RAIZ, 'database', 'schema.sql');
const CAMINHO_PADRAO = path.join(RAIZ, 'data', 'app.db');

/**
 * Abre (ou cria) o banco e garante que as tabelas existem.
 * @param {string} [caminho] caminho do arquivo .db (use ':memory:' nos testes)
 */
function abrirBanco(caminho = process.env.DB_PATH || CAMINHO_PADRAO) {
  if (caminho !== ':memory:') {
    fs.mkdirSync(path.dirname(caminho), { recursive: true });
  }

  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(fs.readFileSync(SCHEMA, 'utf8'));
  return db;
}

module.exports = { abrirBanco, CAMINHO_PADRAO };
