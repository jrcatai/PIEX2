const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = process.env.DB_PATH || path.resolve(__dirname, "ponto.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tabela de configurações do trabalhador
  db.run(`
    CREATE TABLE IF NOT EXISTS configuracoes (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      nome_usuario TEXT DEFAULT 'Trabalhador',
      jornada_minutos INTEGER DEFAULT 480,
      intervalo_minutos INTEGER DEFAULT 0,
      dias_folga_fixos TEXT DEFAULT '[]',
      dias_folga_especificos TEXT DEFAULT '[]'
    )
  `);

  // Insere configuração padrão se não existir
  db.run(`
    INSERT OR IGNORE INTO configuracoes (id, nome_usuario, jornada_minutos, intervalo_minutos, dias_folga_fixos, dias_folga_especificos)
    VALUES (1, 'Trabalhador', 480, 0, '[0, 6]', '[]')
  `);

  // Tabela de registros diários (data no formato YYYY-MM-DD)
  db.run(`
    CREATE TABLE IF NOT EXISTS registros (
      data TEXT PRIMARY KEY,
      entrada TEXT,
      inicio_intervalo TEXT,
      volta_intervalo TEXT,
      saida TEXT,
      eh_folga INTEGER DEFAULT 0
    )
  `);
});

module.exports = db;
