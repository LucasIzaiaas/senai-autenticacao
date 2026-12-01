/**
 * Área restrita: só abre com usuário logado.
 */
const express = require('express');

function criarRotasDashboard(exigirLogin) {
  const router = express.Router();

  // exigirLogin roda antes da rota e bloqueia o acesso direto pela URL.
  router.get('/dashboard', exigirLogin, (req, res) => {
    res.render('dashboard', { titulo: 'Dashboard' });
  });

  return router;
}

module.exports = { criarRotasDashboard };
