/**
 * Ponto de entrada: abre o banco e inicia o servidor HTTP.
 * Uso: npm start  →  http://localhost:3000
 */
const { abrirBanco } = require('./database/connection');
const { criarApp } = require('./app');

const PORTA = Number(process.env.PORT) || 3000;

const db = abrirBanco();
const app = criarApp({ db, segredoSessao: process.env.SESSION_SECRET });

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
