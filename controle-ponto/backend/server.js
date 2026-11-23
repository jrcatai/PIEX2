const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./database");

const app = express();
app.use(cors());
app.use(express.json());

// Funções auxiliares de cálculo de tempo
function paraMinutos(hhmm) {
  if (!hhmm || !hhmm.includes(":")) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function calcularSaldoDia(registro, config) {
  if (!registro || registro.eh_folga) return 0;
  const ent = paraMinutos(registro.entrada);
  const sai = paraMinutos(registro.saida);
  if (ent === null || sai === null) return 0;

  const iniInt = paraMinutos(registro.inicio_intervalo);
  const volInt = paraMinutos(registro.volta_intervalo);

  let intervaloReal = 0;
  if (iniInt !== null && volInt !== null) {
    intervaloReal = volInt - iniInt;
  }

  // Regra HU-002: se o intervalo feito for menor que o configurado, considera-se o intervalo mínimo configurado
  const intervaloConsiderado = Math.max(
    intervaloReal,
    config.intervalo_minutos,
  );
  const tempoTotalBruto = sai - ent;
  const tempoTrabalhado = tempoTotalBruto - intervaloConsiderado;

  return tempoTrabalhado - config.jornada_minutos;
}

// --- ROTAS DE CONFIGURAÇÃO ---
app.get("/api/config", (req, res) => {
  db.get("SELECT * FROM configuracoes WHERE id = 1", (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      ...row,
      dias_folga_fixos: JSON.parse(row.dias_folga_fixos || "[]"),
      dias_folga_especificos: JSON.parse(row.dias_folga_especificos || "[]"),
    });
  });
});

app.put("/api/config", (req, res) => {
  const {
    nome_usuario,
    jornada_minutos,
    intervalo_minutos,
    dias_folga_fixos,
    dias_folga_especificos,
  } = req.body;

  db.run(
    `UPDATE configuracoes SET 
      nome_usuario = ?, 
      jornada_minutos = ?, 
      intervalo_minutos = ?, 
      dias_folga_fixos = ?, 
      dias_folga_especificos = ? 
     WHERE id = 1`,
    [
      nome_usuario,
      jornada_minutos,
      intervalo_minutos,
      JSON.stringify(dias_folga_fixos || []),
      JSON.stringify(dias_folga_especificos || []),
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    },
  );
});

// --- ROTAS DE REGISTROS ---
// Buscar um dia específico
app.get("/api/registros/:data", (req, res) => {
  const { data } = req.params;
  db.get("SELECT * FROM registros WHERE data = ?", [data], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row || null);
  });
});

// Salvar ou atualizar registro de um dia
app.post("/api/registros", (req, res) => {
  const { data, entrada, inicio_intervalo, volta_intervalo, saida, eh_folga } =
    req.body;

  db.run(
    `INSERT INTO registros (data, entrada, inicio_intervalo, volta_intervalo, saida, eh_folga)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(data) DO UPDATE SET
       entrada = excluded.entrada,
       inicio_intervalo = excluded.inicio_intervalo,
       volta_intervalo = excluded.volta_intervalo,
       saida = excluded.saida,
       eh_folga = excluded.eh_folga`,
    [
      data,
      entrada || null,
      inicio_intervalo || null,
      volta_intervalo || null,
      saida || null,
      eh_folga ? 1 : 0,
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    },
  );
});

// Buscar histórico mensal e saldo acumulado do mês
app.get("/api/historico", (req, res) => {
  const { ano, mes } = req.query; // Ex: ano=2026, mes=09
  const prefixo = `${ano}-${String(mes).padStart(2, "0")}%`;

  db.get("SELECT * FROM configuracoes WHERE id = 1", (err, config) => {
    if (err) return res.status(500).json({ error: err.message });

    db.all(
      "SELECT * FROM registros WHERE data LIKE ? ORDER BY data ASC",
      [prefixo],
      (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        let saldoMensalMinutos = 0;
        const registrosComSaldo = rows.map((reg) => {
          const saldoDia = calcularSaldoDia(reg, config);
          saldoMensalMinutos += saldoDia;
          return {
            ...reg,
            saldo_minutos: saldoDia,
          };
        });

        res.json({
          registros: registrosComSaldo,
          saldo_mensal_minutos: saldoMensalMinutos,
        });
      },
    );
  });
});

// Servindo arquivos estáticos do Frontend (React build)
const publicPath = path.join(__dirname, "public");
app.use(express.static(publicPath));

app.get("*", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Aplicação rodando na porta ${PORT}`);
});
