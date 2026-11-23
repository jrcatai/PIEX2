import React, { useState } from 'react';
import { updateConfig } from '../services/api';

function minutosParaHHMM(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function hhmmParaMinutos(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export default function Configuracao({ config, onConfigSaved }) {
  const [nomeUsuario, setNomeUsuario] = useState(config.nome_usuario || 'Trabalhador');
  const [jornada, setJornada] = useState(minutosParaHHMM(config.jornada_minutos || 480));
  const [intervalo, setIntervalo] = useState(minutosParaHHMM(config.intervalo_minutos ?? 60));
  const [folgasFixas, setFolgasFixas] = useState(config.dias_folga_fixos || []);
  const [folgasEspecificas, setFolgasEspecificas] = useState(config.dias_folga_especificos || []);
  const [mensagem, setMensagem] = useState('');

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth(); // 0-indexed
  const nomeMes = hoje.toLocaleDateString('pt-BR', { month: 'long' }).toUpperCase();

  // Dias da semana começando na Segunda-feira (S T Q Q S S D), conforme wireframe
  const cabecalhoSemana = [
    { label: 'S', dayIndex: 1 },
    { label: 'T', dayIndex: 2 },
    { label: 'Q', dayIndex: 3 },
    { label: 'Q', dayIndex: 4 },
    { label: 'S', dayIndex: 5 },
    { label: 'S', dayIndex: 6 },
    { label: 'D', dayIndex: 0 },
  ];

  // Monta grade do calendário do mês atual
  const primeiroDiaMes = new Date(anoAtual, mesAtual, 1).getDay();
  const offsetSegunda = primeiroDiaMes === 0 ? 6 : primeiroDiaMes - 1;
  const totalDiasMes = new Date(anoAtual, mesAtual + 1, 0).getDate();

  function toggleDiaSemanaFixo(dayIndex) {
    if (folgasFixas.includes(dayIndex)) {
      setFolgasFixas(folgasFixas.filter((d) => d !== dayIndex));
    } else {
      setFolgasFixas([...folgasFixas, dayIndex]);
    }
  }

  function toggleDiaEspecifico(dia) {
    const dataISO = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    if (folgasEspecificas.includes(dataISO)) {
      setFolgasEspecificas(folgasEspecificas.filter((d) => d !== dataISO));
    } else {
      setFolgasEspecificas([...folgasEspecificas, dataISO]);
    }
  }

  async function handleSalvar() {
    const novaConfig = {
      nome_usuario: nomeUsuario,
      jornada_minutos: hhmmParaMinutos(jornada),
      intervalo_minutos: hhmmParaMinutos(intervalo),
      dias_folga_fixos: folgasFixas,
      dias_folga_especificos: folgasEspecificas,
    };
    await updateConfig(novaConfig);
    onConfigSaved(novaConfig);
    setMensagem('Configurações salvas com sucesso!');
    setTimeout(() => setMensagem(''), 3000);
  }

  return (
    <div>
      <h1 className="screen-title">Configuração</h1>

      <div className="config-field" style={{ marginBottom: '16px' }}>
        <label>Seu Nome:</label>
        <input
          type="text"
          style={{ width: '220px', textAlign: 'left' }}
          value={nomeUsuario}
          onChange={(e) => setNomeUsuario(e.target.value)}
        />
      </div>

      <div className="config-top">
        <div className="config-field">
          <label>Jornada:</label>
          <input 
            type="time"
            step="60"
            style={{width: '108px'}}
            value={jornada} 
            onChange={(e) => setJornada(e.target.value)} />
          <span>h</span>
        </div>

        <div className="config-field">
          <label>Intervalo:</label>
          <input 
            type="time"
            step="60"
            style={{width: '108px'}}
            value={intervalo} 
            onChange={(e) => setIntervalo(e.target.value)} />
          <span>h</span>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '12px' }}>
        <strong>{nomeMes}</strong>
        <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}>
          Dias de Folga (clique na letra do dia para folga fixa semanal ou no número para escala variável)
        </p>

        <div className="calendar-grid">
          {cabecalhoSemana.map((item, idx) => (
            <div
              key={idx}
              className={`cal-header ${folgasFixas.includes(item.dayIndex) ? 'folga-fixa' : ''}`}
              style={{ color: item.dayIndex === 0 ? '#dc2626' : 'inherit' }}
              onClick={() => toggleDiaSemanaFixo(item.dayIndex)}
            >
              {item.label}
            </div>
          ))}

          {Array.from({ length: offsetSegunda }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}

          {Array.from({ length: totalDiasMes }, (_, i) => {
            const dia = i + 1;
            const dataObj = new Date(anoAtual, mesAtual, dia);
            const dayOfWeek = dataObj.getDay();
            const dataISO = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
            const isFolga = folgasFixas.includes(dayOfWeek) || folgasEspecificas.includes(dataISO);

            return (
              <div
                key={dia}
                className={`cal-day ${dayOfWeek === 0 ? 'sunday' : ''} ${isFolga ? 'folga-marcada' : ''}`}
                onClick={() => toggleDiaEspecifico(dia)}
              >
                {dia}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <button className="btn-link" onClick={handleSalvar}>
          Salvar Configurações
        </button>
        {mensagem && <p style={{ color: '#15803d', fontSize: '0.85rem', marginTop: '6px' }}>{mensagem}</p>}
      </div>
    </div>
  );
}
