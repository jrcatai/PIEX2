import React, { useState, useEffect } from "react";
import { getConfig } from "./services/api";
import Inicio from "./components/Inicio";
import Historico from "./components/Historico";
import Configuracao from "./components/Configuracao";

export default function App() {
  const [tela, setTela] = useState("inicio");
  const [config, setConfig] = useState(null);

  useEffect(() => {
    getConfig().then(setConfig);
  }, []);

  if (!config) {
    return <div className="wireframe-container">Carregando sistema...</div>;
  }

  return (
    <div className="wireframe-container">
      <div className="screen-content">
        {tela === "inicio" && <Inicio config={config} />}
        {tela === "historico" && <Historico />}
        {tela === "configuracao" && (
          <Configuracao
            config={config}
            onConfigSaved={(nova) => setConfig(nova)}
          />
        )}
      </div>

      <nav className="bottom-nav">
        <button
          className={tela === "inicio" ? "active" : ""}
          onClick={() => setTela("inicio")}
        >
          Início
        </button>
        <span>|</span>
        <button
          className={tela === "historico" ? "active" : ""}
          onClick={() => setTela("historico")}
        >
          Histórico
        </button>
        <span>|</span>
        <button
          className={tela === "configuracao" ? "active" : ""}
          onClick={() => setTela("configuracao")}
        >
          Configuração
        </button>
      </nav>
    </div>
  );
}
