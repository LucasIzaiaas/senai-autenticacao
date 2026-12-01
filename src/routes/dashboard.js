/**
 * Área restrita: só abre com usuário logado.
 */
const express = require('express');

/** "2026-12-01 16:33:40" (formato do SQLite) → "01/12/2026 às 16:33" */
function formatarDataHora(texto) {
  const [data, hora = ''] = String(texto).split(' ');
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano} às ${hora.slice(0, 5)}`;
}

function criarRotasDashboard(exigirLogin) {
  const router = express.Router();

  // exigirLogin roda antes da rota e bloqueia o acesso direto pela URL.
  router.get('/dashboard', exigirLogin, (req, res) => {
    res.render('dashboard', {
      titulo: 'Dashboard',
      criadoEm: formatarDataHora(req.usuario.criado_em),
    });
  });

  return router;
}

module.exports = { criarRotasDashboard };
