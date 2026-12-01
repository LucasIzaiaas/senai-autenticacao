/**
 * Middlewares de controle de acesso.
 */

/**
 * Protege rotas restritas: sem sessão válida, manda para o login.
 * Também carrega o usuário logado em req.usuario / res.locals.usuario.
 */
function criarExigirLogin(usuarios) {
  return function exigirLogin(req, res, next) {
    const usuario = req.session.usuarioId ? usuarios.buscarPorId(req.session.usuarioId) : null;

    if (!usuario) {
      req.session.mensagem = { tipo: 'erro', texto: 'Faça login para acessar esta página.' };
      return res.redirect('/login');
    }

    // Impede que o navegador guarde a página restrita em cache: depois do
    // logout, o botão "Voltar" não mostra o dashboard de novo.
    res.set('Cache-Control', 'no-store');
    req.usuario = usuario;
    res.locals.usuario = usuario;
    next();
  };
}

/** Telas de login e cadastro: quem já está logado vai direto ao dashboard. */
function apenasVisitante(req, res, next) {
  if (req.session.usuarioId) return res.redirect('/dashboard');
  next();
}

module.exports = { criarExigirLogin, apenasVisitante };
