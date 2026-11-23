const API_URL = import.meta.env.DEV ? "http://localhost:3001/api" : "/api"; //para continuar testando localmente no modo dev do Vite

export async function getConfig() {
  const res = await fetch(`${API_URL}/config`);
  return res.json();
}

export async function updateConfig(config) {
  const res = await fetch(`${API_URL}/config`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  return res.json();
}

export async function getRegistroDia(data) {
  const res = await fetch(`${API_URL}/registros/${data}`);
  return res.json();
}

export async function salvarRegistro(registro) {
  const res = await fetch(`${API_URL}/registros`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(registro),
  });
  return res.json();
}

export async function getHistorico(ano, mes) {
  const res = await fetch(`${API_URL}/historico?ano=${ano}&mes=${mes}`);
  return res.json();
}
