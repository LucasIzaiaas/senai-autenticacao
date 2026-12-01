/**
 * Rotas públicas de autenticação: cadastro (signup) e login.
 */
const express = require('express');
const { limpar, validarCadastro, validarLogin, SENHA_MINIMA } = require('../validacao');

function criarRotasAuth(usuarios) {
  const router = express.Router();

  // ---------- Cadastro ----------
  router.get('/cadastro', (req, res) => {
    res.render('cadastro', { titulo: 'Criar conta', dados: {}, erros: [], SENHA_MINIMA });
  });

  router.post('/cadastro', (req, res) => {
    const dados = {
      nome: limpar(req.body.nome),
      email: limpar(req.body.email).toLowerCase(),
      senha: typeof req.body.senha === 'string' ? req.body.senha : '',
      confirmacao: typeof req.body.confirmacao === 'string' ? req.body.confirmacao : '',
    };

    const erros = validarCadastro(dados);
    if (erros.length === 0 && usuarios.buscarPorEmail(dados.email)) {
      erros.push('Já existe uma conta com este e-mail.');
    }

    if (erros.length > 0) {
      // Devolve o formulário com os erros, mantendo nome e e-mail digitados.
      return res.status(400).render('cadastro', {
        titulo: 'Criar conta',
        dados: { nome: dados.nome, email: dados.email },
        erros,
        SENHA_MINIMA,
      });
    }

    usuarios.criar(dados);
    req.session.mensagem = {
      tipo: 'sucesso',
      texto: 'Conta criada com sucesso! Entre com seu e-mail e senha.',
    };
    res.redirect('/login');
  });

  // ---------- Login ----------
  router.get('/login', (req, res) => {
    res.render('login', { titulo: 'Entrar', email: '', erro: null });
  });

  router.post('/login', (req, res, next) => {
    const email = limpar(req.body.email).toLowerCase();
    const senha = typeof req.body.senha === 'string' ? req.body.senha : '';

    const [erroValidacao] = validarLogin({ email, senha });
    // Mesma mensagem para e-mail inexistente e senha errada: assim ninguém
    // descobre quais e-mails estão cadastrados.
    const usuario = erroValidacao ? null : usuarios.autenticar(email, senha);

    if (!usuario) {
      return res.status(401).render('login', {
        titulo: 'Entrar',
        email,
        erro: erroValidacao || 'E-mail ou senha incorretos. Verifique os dados e tente novamente.',
      });
    }

    // Gera uma sessão nova ao entrar (evita "fixação de sessão").
    req.session.regenerate((erro) => {
      if (erro) return next(erro);
      req.session.usuarioId = usuario.id;
      res.redirect('/dashboard');
    });
  });

  return router;
}

module.exports = { criarRotasAuth };
