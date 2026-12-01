/**
 * Validação dos formulários. Cada função devolve uma lista de erros
 * (vazia quando está tudo certo). A validação é feita no servidor,
 * porque a do navegador (atributo required) pode ser burlada.
 */
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SENHA_MINIMA = 6;

/** Remove espaços das pontas; valores ausentes viram string vazia. */
function limpar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarCadastro({ nome, email, senha, confirmacao }) {
  const erros = [];

  if (!nome || !email || !senha || !confirmacao) {
    erros.push('Preencha todos os campos.');
    return erros;
  }
  if (nome.length < 2) erros.push('O nome precisa ter pelo menos 2 letras.');
  if (!EMAIL_VALIDO.test(email)) erros.push('Informe um e-mail válido.');
  if (senha.length < SENHA_MINIMA) {
    erros.push(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
  }
  if (senha !== confirmacao) erros.push('A confirmação não é igual à senha.');

  return erros;
}

function validarLogin({ email, senha }) {
  return !email || !senha ? ['Informe o e-mail e a senha.'] : [];
}

module.exports = { limpar, validarCadastro, validarLogin, SENHA_MINIMA };
