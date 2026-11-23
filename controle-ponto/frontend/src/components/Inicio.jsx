import React, { useState, useEffect } from 'react';
import { getRegistroDia, salvarRegistro, getHistorico } from '../services/api';

function formatarMinutos(totalMin, mostrarSinal = false) {
  const sinal = totalMin < 0 ? '-' : mostrarSinal && totalMin > 0 ? '+' : '';
  const abs = Math.abs(totalMin);
  const h = String(Math.floor(abs / 60)).padStart(2, '0');
  const m = String(abs % 60).padStart(2, '0');
  return `${sinal}${h}:${m} h`;
}

function paraMinutos(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutosParaHora(mins) {
  const total = ((mins % 1440) + 1440) % 1440;
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m} h`;
}

export default function Inicio({ config }) {
  const [agora, setAgora] = useState(new Date());
  const [registro, setRegistro] = useState(null);
  const [saldoMes, setSaldoMes] = useState(0);
  const [campoAtivo, setCampoAtivo] = useState(null);
  const [valorInput, setValorInput] = useState('');
  const [alertaIntervalo, setAlertaIntervalo] = useState('');

  const dataHojeISO = agora.toISOString().split('T')[0];

  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    carregarDados();
  }, [config]);

  async function carregarDados() {
    const reg = await getRegistroDia(dataHojeISO);
    const [ano, mes] = dataHojeISO.split('-');
    const hist = await getHistorico(ano, mes);
    setSaldoMes(hist.saldo_mensal_minutos || 0);

    if (reg) {
      setRegistro(reg);
    } else {
      // Verifica se hoje está marcado como folga na configuração
      const diaSemana = new Date().getDay();
      const ehFolgaConfig =
        config.dias_folga_fixos?.includes(diaSemana) ||
        config.dias_folga_especificos?.includes(dataHojeISO);

      setRegistro({
        data: dataHojeISO,
        entrada: '',
        inicio_intervalo: '',
        volta_intervalo: '',
        saida: '',
        eh_folga: ehFolgaConfig ? 1 : 0,
      });
    }
  }

  function getSaudacao() {
    const hora = agora.getHours();
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  async function handleSalvarEtapa(campo) {
    if (!valorInput) return;
    const atualizado = { ...registro, [campo]: valorInput, eh_folga: 0 };
    await salvarRegistro(atualizado);
    setCampoAtivo(null);
    setValorInput('');
    await carregarDados();
  }

  async function alternarFolga(marcarFolga) {
    const atualizado = {
      data: dataHojeISO,
      entrada: '',
      inicio_intervalo: '',
      volta_intervalo: '',
      saida: '',
      eh_folga: marcarFolga ? 1 : 0,
    };
    await salvarRegistro(atualizado);
    await carregarDados();
  }

  // Cálculo de estimativa de saída ou saldo final
  useEffect(() => {
    setAlertaIntervalo('');
    if (!registro || registro.eh_folga) return;
    const ini = paraMinutos(registro.inicio_intervalo);
    const vol = paraMinutos(registro.volta_intervalo);
    if (ini !== null && vol !== null) {
      const duracao = vol - ini;
      if (duracao < config.intervalo_minutos) {
        setAlertaIntervalo(
          `Atenção: Intervalo de ${duracao} min é menor que o configurado (${config.intervalo_minutos} min). O sistema considerará ${config.intervalo_minutos} min na saída.`
        );
      } else if (duracao > config.intervalo_minutos) {
        setAlertaIntervalo(
          `Intervalo excedente de ${duracao - config.intervalo_minutos} min adicionado ao horário de saída.`
        );
      }
    }
  }, [registro, config]);

  function calcularBanner() {
    if (!registro) return { texto: 'Carregando...', classe: '' };

    if (registro.eh_folga) {
      return {
        texto: `Saldo do mês: ${formatarMinutos(saldoMes, true)}`,
        classe: saldoMes >= 0 ? 'positivo' : '',
      };
    }

    const ent = paraMinutos(registro.entrada);
    if (ent === null) {
      return { texto: 'Estimativa de saída: xx:xx h', classe: '' };
    }

    const iniInt = paraMinutos(registro.inicio_intervalo);
    const volInt = paraMinutos(registro.volta_intervalo);
    const sai = paraMinutos(registro.saida);

    let intervaloConsiderado = config.intervalo_minutos;
    if (iniInt !== null && volInt !== null) {
      const intervaloReal = volInt - iniInt;
      intervaloConsiderado = Math.max(intervaloReal, config.intervalo_minutos);
    }

    // Estado 5: Saída já registrada -> mostra Saldo do dia
    if (sai !== null) {
      const trabalhado = sai - ent - intervaloConsiderado;
      const saldoDia = trabalhado - config.jornada_minutos;
      return {
        texto: `Saldo do dia: ${formatarMinutos(saldoDia, true)}`,
        classe: saldoDia >= 0 ? 'positivo' : '',
      };
    }

    // Estados 2, 3 e 4: Estimativa de saída
    const estimativaSaidaMin = ent + config.jornada_minutos + intervaloConsiderado;
    return {
      texto: `Estimativa de saída: ${minutosParaHora(estimativaSaidaMin)}`,
      classe: '',
    };
  }

  if (!registro) return null;

  // Define qual é o próximo campo a ser habilitado (Fluxo Inicial)
  const proximoCampo = !registro.entrada
    ? 'entrada'
    : !registro.inicio_intervalo
    ? 'inicio_intervalo'
    : !registro.volta_intervalo
    ? 'volta_intervalo'
    : !registro.saida
    ? 'saida'
    : null;

  const etapas = [
    { key: 'entrada', label: 'Entrada:' },
    { key: 'inicio_intervalo', label: 'Início intervalo:' },
    { key: 'volta_intervalo', label: 'Retorno intervalo:' },
    { key: 'saida', label: 'Saída:' },
  ];

  const banner = calcularBanner();

  return (
    <div>
      <h1 className="screen-title">Registro de Jornada de Trabalho</h1>

      <div className="header-info">
        <p>
          {getSaudacao()}, <strong>{config.nome_usuario}</strong>
        </p>
        <p>
          {agora.toLocaleDateString('pt-BR')} —{' '}
          {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {registro.eh_folga ? (
        <div className="folga-box">
          <p>Hoje é seu dia de Folga</p>
          <button className="btn-link" onClick={() => alternarFolga(false)}>
            Registrar ponto mesmo assim
          </button>
        </div>
      ) : (
        <>
          <div className="form-rows">
            {etapas.map((etapa) => {
              const valor = registro[etapa.key];
              const isProximo = proximoCampo === etapa.key;

              return (
                <div className="form-row" key={etapa.key}>
                  <label>{etapa.label}</label>
                  <div className={`slot-box ${!valor && !isProximo ? 'disabled' : ''} ${valor ? 'disabled' : ''}`}>
                    {valor ? (
                      <span>{valor}</span>
                    ) : isProximo ? (
                      campoAtivo === etapa.key ? (
                        <div style={{ display: 'flex', width: '100%', padding: '0 4px' }}>
                          <input
                            type="time"
                            step="60"
                            value={valorInput}
                            onChange={(e) => setValorInput(e.target.value)}
                            autoFocus
                          />
                          <button
                            className="btn-register"
                            style={{ width: 'auto', padding: '0 6px' }}
                            onClick={() => handleSalvarEtapa(etapa.key)}
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn-register"
                          onClick={() => {
                            setCampoAtivo(etapa.key);
                            setValorInput('');
                          }}
                        >
                          Registrar
                        </button>
                      )
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {!registro.entrada && (
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <button className="btn-link" onClick={() => alternarFolga(true)}>
                Marcar hoje como Folga
              </button>
            </div>
          )}
        </>
      )}

      {alertaIntervalo && <p className="alerta-texto">{alertaIntervalo}</p>}

      <div className={`status-banner ${banner.classe}`}>{banner.texto}</div>
    </div>
  );
}
