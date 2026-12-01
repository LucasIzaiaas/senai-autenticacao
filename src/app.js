/**
 * Monta a aplicação Express (sem abrir a porta).
 * Fica separado do server.js para os testes poderem usar a app direto.
 */
const crypto = require('node:crypto');
const path = require('node:path');
const express = require('express');
const session = require('express-session');

const { criarModelUsuario } = require('./models/usuario');
const { criarRotasAuth } = require('./routes/auth');
const { criarRotasDashboard } = require('./routes/dashboard');
const { criarExigirLogin } = require('./middlewares/auth');

/**
 * @param {object} opcoes
 * @param {import('node:sqlite').DatabaseSync} opcoes.db  conexão com o banco
 * @param {string} [opcoes.segredoSessao] chave que assina o cookie de sessão
 */
function criarApp({ db, segredoSessao }) {
  const app = express();
  const usuarios = criarModelUsuario(db);

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '..', 'views'));
  app.disable('x-powered-by');

  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(express.urlencoded({ extended: false }));

  // Sessão: o navegador guarda só um cookie com o id; os dados ficam no servidor.
  app.use(
    session({
      name: 'sid',
      // Sem SESSION_SECRET definido, gera uma chave nova a cada inicialização
      // (os usuários continuam salvos; só precisam entrar de novo).
      secret: segredoSessao || crypto.randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true, // JavaScript da página não consegue ler o cookie
        sameSite: 'lax', // dificulta o envio do cookie a partir de outros sites
        maxAge: 1000 * 60 * 60 * 2, // 2 horas
      },
    })
  );

  // Mensagens de uma única exibição ("flash"), guardadas na sessão.
  app.use((req, res, next) => {
    res.locals.mensagem = req.session.mensagem || null;
    delete req.session.mensagem;
    next();
  });

  // Página inicial: manda para o dashboard se já estiver logado, senão para o login.
  app.get('/', (req, res) => {
    res.redirect(req.session.usuarioId ? '/dashboard' : '/login');
  });

  // Rotas
  app.use(criarRotasAuth(usuarios));
  app.use(criarRotasDashboard(criarExigirLogin(usuarios)));

  // Página não encontrada
  app.use((req, res) => {
    res.status(404).render('erro', { titulo: 'Página não encontrada', codigo: 404 });
  });

  return app;
}

module.exports = { criarApp };
