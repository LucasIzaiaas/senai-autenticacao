/**
 * Testes de integração do fluxo completo: cadastro, login, dashboard e logout.
 * Rodar com: npm test
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');

const { abrirBanco } = require('../src/database/connection');
const { criarApp } = require('../src/app');

const USUARIO = {
  nome: 'Maria Teste',
  email: 'maria@exemplo.test',
  senha: 'teste123',
  confirmacao: 'teste123',
};

describe('fluxo de autenticação', () => {
  let app;

  before(() => {
    app = criarApp({ db: abrirBanco(':memory:'), segredoSessao: 'segredo-de-teste' });
  });

  test('cadastro vazio é recusado com mensagem', async () => {
    const res = await request(app).post('/cadastro').type('form').send({});
    assert.equal(res.status, 400);
    assert.match(res.text, /Preencha todos os campos/);
  });

  test('cadastro com confirmação diferente é recusado', async () => {
    const res = await request(app)
      .post('/cadastro')
      .type('form')
      .send({ ...USUARIO, confirmacao: 'outra-senha' });
    assert.equal(res.status, 400);
    assert.match(res.text, /confirmação não é igual/);
  });

  test('cadastro válido redireciona ao login', async () => {
    const res = await request(app).post('/cadastro').type('form').send(USUARIO);
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, '/login');
  });

  test('e-mail repetido não pode ser cadastrado de novo', async () => {
    const res = await request(app)
      .post('/cadastro')
      .type('form')
      .send({ ...USUARIO, email: 'MARIA@exemplo.test' });
    assert.equal(res.status, 400);
    assert.match(res.text, /Já existe uma conta/);
  });

  test('senha errada mostra mensagem de erro', async () => {
    const res = await request(app)
      .post('/login')
      .type('form')
      .send({ email: USUARIO.email, senha: 'errada' });
    assert.equal(res.status, 401);
    assert.match(res.text, /E-mail ou senha incorretos/);
  });

  test('e-mail inexistente mostra a mesma mensagem de erro', async () => {
    const res = await request(app)
      .post('/login')
      .type('form')
      .send({ email: 'ninguem@exemplo.test', senha: 'qualquer' });
    assert.equal(res.status, 401);
    assert.match(res.text, /E-mail ou senha incorretos/);
  });

  test('dashboard sem login redireciona ao login', async () => {
    const res = await request(app).get('/dashboard');
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, '/login');
  });

  test('login, boas-vindas e logout', async () => {
    const navegador = request.agent(app); // guarda o cookie como um navegador

    const login = await navegador
      .post('/login')
      .type('form')
      .send({ email: USUARIO.email, senha: USUARIO.senha });
    assert.equal(login.headers.location, '/dashboard');

    const painel = await navegador.get('/dashboard');
    assert.equal(painel.status, 200);
    assert.match(painel.text, /Olá, Maria Teste!/);
    assert.equal(painel.headers['cache-control'], 'no-store');

    const sair = await navegador.post('/logout');
    assert.equal(sair.headers.location, '/login');

    const depois = await navegador.get('/dashboard');
    assert.equal(depois.status, 302);
    assert.equal(depois.headers.location, '/login');
  });

  test('o nome é escapado no HTML (sem injeção de código)', async () => {
    const navegador = request.agent(app);
    await navegador.post('/cadastro').type('form').send({
      ...USUARIO,
      nome: '<script>alert(1)</script>',
      email: 'xss@exemplo.test',
    });
    await navegador.post('/login').type('form').send({ email: 'xss@exemplo.test', senha: USUARIO.senha });
    const painel = await navegador.get('/dashboard');
    assert.doesNotMatch(painel.text, /<script>alert/);
    assert.match(painel.text, /&lt;script&gt;/);
  });
});

describe('persistência', () => {
  let pasta;

  before(() => {
    pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'senai-auth-'));
  });

  after(() => {
    fs.rmSync(pasta, { recursive: true, force: true });
  });

  test('usuário continua existindo depois de reiniciar a aplicação', async () => {
    const arquivo = path.join(pasta, 'app.db');

    // 1ª "execução": cadastra e fecha o banco
    const db1 = abrirBanco(arquivo);
    await request(criarApp({ db: db1 })).post('/cadastro').type('form').send(USUARIO);
    db1.close();

    // 2ª "execução": abre o mesmo arquivo e faz login
    const db2 = abrirBanco(arquivo);
    const res = await request(criarApp({ db: db2 }))
      .post('/login')
      .type('form')
      .send({ email: USUARIO.email, senha: USUARIO.senha });
    db2.close();

    assert.equal(res.headers.location, '/dashboard');
  });
});
