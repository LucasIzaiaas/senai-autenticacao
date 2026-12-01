/**
 * Model de usuários: todo acesso à tabela `usuarios` passa por aqui.
 *
 * As senhas são protegidas com scrypt (módulo nativo `node:crypto`),
 * um algoritmo de hash lento e com "salt", próprio para senhas.
 */
const crypto = require('node:crypto');

const TAMANHO_HASH = 64;

/** Gera o hash da senha. Se o salt não for informado, cria um novo. */
function gerarHash(senha, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(senha, salt, TAMANHO_HASH).toString('hex');
  return { hash, salt };
}

/** Compara a senha digitada com o hash salvo, em tempo constante. */
function senhaConfere(senha, hashSalvo, salt) {
  const { hash } = gerarHash(senha, salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(hashSalvo, 'hex'));
}

function criarModelUsuario(db) {
  const buscarPorEmailSql = db.prepare('SELECT * FROM usuarios WHERE email = ?');
  const buscarPorIdSql = db.prepare('SELECT id, nome, email, criado_em FROM usuarios WHERE id = ?');
  const inserirSql = db.prepare(
    'INSERT INTO usuarios (nome, email, senha_hash, senha_salt) VALUES (?, ?, ?, ?)'
  );

  return {
    buscarPorEmail(email) {
      return buscarPorEmailSql.get(email);
    },

    buscarPorId(id) {
      return buscarPorIdSql.get(id);
    },

    /** Cadastra um usuário e devolve o id gerado. */
    criar({ nome, email, senha }) {
      const { hash, salt } = gerarHash(senha);
      const resultado = inserirSql.run(nome, email, hash, salt);
      return Number(resultado.lastInsertRowid);
    },

    /**
     * Confere e-mail e senha. Devolve o usuário (sem os dados da senha)
     * ou null se as credenciais estiverem erradas.
     */
    autenticar(email, senha) {
      const usuario = buscarPorEmailSql.get(email);
      if (!usuario) {
        // Calcula um hash mesmo assim, para a resposta demorar o mesmo tempo
        // e não revelar se o e-mail existe.
        gerarHash(senha);
        return null;
      }
      if (!senhaConfere(senha, usuario.senha_hash, usuario.senha_salt)) {
        return null;
      }
      return { id: usuario.id, nome: usuario.nome, email: usuario.email };
    },
  };
}

module.exports = { criarModelUsuario };
