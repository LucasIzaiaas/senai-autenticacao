-- =============================================================
-- Script de criação do banco de dados (SQLite)
-- Executado automaticamente ao iniciar a aplicação, ou manualmente
-- com: npm run db:init
-- =============================================================

-- Tabela de usuários cadastrados.
-- A senha NUNCA é salva em texto puro: guardamos apenas o hash
-- (scrypt) e o "salt" aleatório usado para gerá-lo.
CREATE TABLE IF NOT EXISTS usuarios (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nome        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    senha_hash  TEXT    NOT NULL,
    senha_salt  TEXT    NOT NULL,
    criado_em   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
