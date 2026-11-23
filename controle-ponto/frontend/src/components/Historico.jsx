import React, { useState, useEffect } from 'react';
import { getHistorico, salvarRegistro } from '../services/api';

function formatarMinutos(totalMin) {
  const sinal = totalMin < 0 ? '-' : totalMin > 0 ? '+' : '';
  const abs = Math.abs(totalMin);
  const h = String(Math.floor(abs / 60)).padStart(2, '0');
  const m = String(abs % 60).padStart(2, '0');
  return `${sinal}${h}:${m}`;
}

export default function Historico() {
  const hoje = new Date();
  const [mes, setMes] = useState(String(hoje.getMonth() + 1).padStart(2, '0'));
  const [ano, setAno] = useState(String(hoje.getFullYear()));
  const [registros, setRegistros] = useState([]);
  const [saldoMensal, setSaldoMensal] = useState(0);

  const [diaSelecionado, setDiaSelecionado] = useState(null);
  const [editando, setEditando] = useState(false);
  const [formEdicao, setFormEdicao] = useState({});

  useEffect(() => {
    carregarHistorico();
  }, [ano, mes]);

  async function carregarHistorico() {
    const dados = await getHistorico(ano, mes);
    setRegistros(dados.registros || []);
    setSaldoMensal(dados.saldo_mensal_minutos || 0);
    setDiaSelecionado(null);
    setEditando(false);
  }

  function iniciarEdicao(reg) {
    setEditando(true);
    setFormEdicao({ ...reg });
  }

  async function salvarEdicao() {
    await salvarRegistro(formEdicao);
    await carregarHistorico();
  }

  return (
    <div>
      <h1 className="screen-title">Histórico de Jornada de Trabalho</h1>

      <div className="historico-controls">
        <div>
          <label>Mês: </label>
          <select value={mes} onChange={(e) => setMes(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => {
              const m = String(i + 1).padStart(2, '0');
              return (
                <option key={m} value={m}>
                  {m}
                </option>
              );
            })}
          </select>

          <label style={{ marginLeft: '12px' }}>Ano: </label>
          <select value={ano} onChange={(e) => setAno(e.target.value)}>
            {['2025', '2026', '2027'].map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <strong>
            Saldo: {saldoMensal >= 0 ? `+${saldoMensal}` : saldoMensal} min ({formatarMinutos(saldoMensal)} h)
          </strong>
        </div>
      </div>

      <table className="historico-table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Entrada</th>
            <th>Intervalo</th>
            <th>Volta</th>
            <th>Saída</th>
            <th>Saldo</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          {registros.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ padding: '20px', color: '#6b7280' }}>
                Nenhum registro encontrado para este mês.
              </td>
            </tr>
          ) : (
            registros.map((reg) => {
              const isSelected = diaSelecionado === reg.data;
              const isEditingRow = isSelected && editando;
              const diaNumero = reg.data.split('-')[2];

              return (
                <tr
                  key={reg.data}
                  className={isSelected ? 'selected' : ''}
                  onClick={() => {
                    if (!editando) setDiaSelecionado(reg.data);
                  }}
                >
                  <td>{diaNumero}</td>

                  {reg.eh_folga && !isEditingRow ? (
                    <td colSpan="4">Folga</td>
                  ) : isEditingRow ? (
                    <>
                      <td>
                        <input
                          type="time"
                          step="60"
                          value={formEdicao.entrada || ''}
                          onChange={(e) => setFormEdicao({ ...formEdicao, entrada: e.target.value, eh_folga: 0 })}
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          step="60"
                          value={formEdicao.inicio_intervalo || ''}
                          onChange={(e) => setFormEdicao({ ...formEdicao, inicio_intervalo: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          step="60"
                          value={formEdicao.volta_intervalo || ''}
                          onChange={(e) => setFormEdicao({ ...formEdicao, volta_intervalo: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          step="60"
                          value={formEdicao.saida || ''}
                          onChange={(e) => setFormEdicao({ ...formEdicao, saida: e.target.value })}
                        />
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{reg.entrada || '--:--'}</td>
                      <td>{reg.inicio_intervalo || '--:--'}</td>
                      <td>{reg.volta_intervalo || '--:--'}</td>
                      <td>{reg.saida || '--:--'}</td>
                    </>
                  )}

                  <td>
                    <strong>{formatarMinutos(reg.saldo_minutos)}</strong>
                  </td>

                  <td>
                    {isEditingRow ? (
                      <button className="btn-link" style={{ marginTop: 0 }} onClick={salvarEdicao} title="Salvar">
                        Salvar
                      </button>
                    ) : (
                      <button
                        className="btn-link"
                        style={{ marginTop: 0 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDiaSelecionado(reg.data);
                          iniciarEdicao(reg);
                        }}
                        title="Editar"
                      >
                        ✎
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}