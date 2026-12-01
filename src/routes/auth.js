/**
 * Rotas públicas de autenticação: cadastro (signup).
 */
const express = require('express');
const { limpar, validarCadastro, SENHA_MINIMA } = require('../validacao');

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

  return router;
}

module.exports = { criarRotasAuth };
