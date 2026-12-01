# Sistema de Autenticação e Dashboard

Desafio Prático — SENAI (Desenvolvimento de Sistemas).

Aplicação web com fluxo completo de controle de acesso:

- **Cadastro (Signup)** — nome, e-mail, senha e confirmação, com validação dos campos antes de salvar.
- **Login** — e-mail e senha; credenciais erradas mostram uma mensagem de erro clara.
- **Dashboard (área restrita)** — só abre com usuário logado; mostra "Olá, [Nome]" e o botão **Sair**, que encerra a sessão e volta ao login.

## Tecnologias

| Parte | Escolha |
|---|---|
| Linguagem | JavaScript (Node.js 22.13 ou mais novo) |
| Servidor web | Express 5 |
| Telas | EJS (HTML gerado no servidor) + CSS |
| Sessão | express-session (cookie `httpOnly`) |
| Banco de dados | **SQLite local**, pelo módulo nativo `node:sqlite` do Node — não precisa instalar servidor de banco nem compilar driver |
| Senhas | hash **scrypt** com *salt* (`node:crypto`) — a senha nunca é salva em texto puro |
| Testes | `node:test` + supertest |

## Como rodar na máquina do avaliador

### 1. Pré-requisitos

- **Node.js 22.13 ou mais novo** (recomendado: versão LTS atual — https://nodejs.org).
  Confira com:

  ```bash
  node -v
  ```

- Git (só para clonar; também dá para baixar o ZIP pelo GitHub).

### 2. Baixar o projeto e instalar as dependências

```bash
git clone https://github.com/LucasIzaiaas/senai-autenticacao.git
cd senai-autenticacao
npm install
```

### 3. Configurar o banco de dados

Não é preciso configurar nada: o banco **SQLite** é um arquivo local (`data/app.db`) criado
automaticamente na primeira vez que a aplicação inicia, usando o script
[`database/schema.sql`](database/schema.sql).

Se quiser criar o banco antes, manualmente:

```bash
npm run db:init
```

### 4. Iniciar a aplicação

```bash
npm start
```

Abra **http://localhost:3000** no navegador.

### 5. Roteiro de teste sugerido

1. Clique em **Cadastre-se**, tente enviar o formulário vazio (aparece "Preencha todos os campos.") e depois cadastre um usuário.
2. No login, digite uma senha errada → aparece "E-mail ou senha incorretos".
3. Entre com a senha certa → abre o dashboard com "Olá, [seu nome]!".
4. Clique em **Sair** → volta ao login. Acesse http://localhost:3000/dashboard direto → é redirecionado ao login.
5. Pare o servidor (`Ctrl + C`), rode `npm start` de novo e entre com o mesmo usuário → ele continua cadastrado.

### 6. Testes automatizados (opcional)

```bash
npm test
```

São 10 testes cobrindo cadastro, login, proteção do dashboard, logout e persistência.

## Configurações opcionais (variáveis de ambiente)

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `DB_PATH` | `data/app.db` | Caminho do arquivo do banco |
| `SESSION_SECRET` | gerado a cada início | Chave que assina o cookie de sessão. Sem ela, quem estava logado precisa entrar de novo depois de reiniciar (os usuários continuam salvos). |

Exemplo no PowerShell: `$env:PORT=8080; npm start`

## Estrutura do projeto

```
senai-autenticacao/
├── database/
│   └── schema.sql            # script de criação do banco (tabela usuarios)
├── public/css/style.css      # visual das telas
├── src/
│   ├── server.js             # ponto de entrada: abre o banco e sobe o servidor
│   ├── app.js                # monta o Express (sessão, rotas, 404)
│   ├── validacao.js          # regras de validação dos formulários
│   ├── database/
│   │   ├── connection.js     # conexão SQLite + execução do schema.sql
│   │   └── init.js           # npm run db:init
│   ├── models/usuario.js     # acesso à tabela usuarios e hash de senha
│   ├── middlewares/auth.js   # exigirLogin (protege o dashboard) e apenasVisitante
│   └── routes/
│       ├── auth.js           # /cadastro, /login, /logout
│       └── dashboard.js      # /dashboard (área restrita)
├── views/                    # telas EJS (cadastro, login, dashboard, erro)
└── test/autenticacao.test.js # testes automatizados
```

## Segurança básica aplicada

- **Dashboard protegido no servidor**: o middleware `exigirLogin` confere a sessão antes de mostrar a página; acesso direto pela URL redireciona ao login.
- Senhas guardadas só como **hash scrypt com salt**, comparadas em tempo constante.
- A mesma mensagem de erro para e-mail inexistente e senha errada (não revela quem tem conta).
- Sessão **regenerada** no login e **destruída** no logout (cookie apagado).
- Cookie de sessão `httpOnly` e `sameSite=lax`; logout por `POST`.
- Página restrita com `Cache-Control: no-store` (o botão Voltar não mostra o dashboard depois de sair).
- Todo texto do usuário é escapado pelo EJS (`<%= %>`), evitando injeção de HTML/JavaScript.
- Consultas ao banco com parâmetros (`?`), evitando SQL injection.

## Rotas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/` | todos | Redireciona para o dashboard (logado) ou login |
| GET/POST | `/cadastro` | visitante | Tela e envio do cadastro |
| GET/POST | `/login` | visitante | Tela e envio do login |
| GET | `/dashboard` | **logado** | Área restrita |
| POST | `/logout` | todos | Encerra a sessão |
