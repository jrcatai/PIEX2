# Controle de Jornada de Trabalho

Aplicação web minimalista desenvolvida para o controle diário e mensal de horas trabalhadas, voltada para trabalhadores que registram ponto em relógios eletrônicos (REP) e recebem apenas o comprovante impresso.

O sistema permite transcrever os horários do comprovante de ponto, calcula dinamicamente a **estimativa de saída** para evitar débitos ou horas extras indesejadas, alerta sobre intervalos fora do padrão configurado e consolida o **saldo diário e mensal** em um banco de dados local.

---

## Funcionalidades Principais

- **Registro Diário (Tela Inicial):** Transcrição passo a passo dos horários do comprovante (`Entrada`, `Início intervalo`, `Retorno intervalo` e `Saída`), com suporte a marcação de dias de folga.
- **Cálculo Dinâmico e Alertas:** Atualiza automaticamente o horário previsto de saída após cada marcação e alerta caso o intervalo de descanso seja menor ou maior que o tempo configurado.
- **Histórico e Edição:** Consulta dos registros por mês e ano, exibição do saldo acumulado e edição direta de horários esquecidos ou digitados incorretamente com recálculo imediato.
- **Configuração Flexível:** Personalização do nome do trabalhador, duração da jornada diária, duração mínima do intervalo e calendário de folgas (dias fixos da semana ou datas pontuais em escalas variáveis).

---

## Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (ES6+), React 18 e Vite.
- **Backend:** Node.js e Express.
- **Banco de Dados:** SQLite (`sqlite3`).
- **Infraestrutura / Deploy:** Docker (Multi-stage build) e Docker Compose.

---

## Estrutura do Projeto

```text
controle-ponto/
├── Dockerfile               # Build multi-stage (Frontend React + Backend Node/SQLite)
├── docker-compose.yml       # Orquestração e persistência de volume do banco
├── .dockerignore            # Arquivos ignorados na imagem Docker
├── README.md                # Documentação do projeto
├── backend/
│   ├── package.json         # Dependências do servidor Node/Express/SQLite
│   ├── database.js          # Conexão e criação das tabelas SQLite
│   └── server.js            # API REST e servidor de arquivos estáticos
└── frontend/
    ├── package.json         # Dependências do React/Vite
    ├── index.html           # Ponto de entrada HTML
    └── src/
        ├── main.jsx         # Inicialização do React
        ├── App.jsx          # Roteamento de telas e navegação inferior
        ├── App.css          # Estilização minimalista baseada nos wireframes
        ├── services/
        │   └── api.js       # Camada de comunicação com a API REST
        └── components/
            ├── Inicio.jsx       # Tela inicial de registro e estimativa de saída
            ├── Historico.jsx    # Tela de relatório mensal e edição de pontos
            └── Configuracao.jsx # Tela de parâmetros de jornada, intervalo e folgas
```

---

## Como Executar

### Opção 1: Via Docker (Recomendado)

Certifique-se de ter o **Docker** e o **Docker Compose** instalados. Na raiz do projeto, execute:

```bash
docker compose up -d --build
```

- Acesse a aplicação no navegador em: `http://localhost:3001`
- Os dados do banco SQLite ficarão salvos localmente na pasta `./dados_sqlite/ponto.db`.
- Para encerrar o container: `docker compose down`

### Opção 2: Execução Local (Sem Docker)

É necessário ter o **Node.js (v18 ou superior)** instalado.

1. **Iniciar o Backend:**
   
   ```bash
   cd backend
   npm install
   npm start
   ```
   
   O servidor iniciará na porta `3001` e criará o arquivo `ponto.db` automaticamente.

2. **Iniciar o Frontend (em outro terminal):**
   
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   
   Acesse o endereço exibido no terminal (geralmente `http://localhost:5173`).

---

## Endpoints da API

| Método | Rota                             | Descrição                                                                       |
|:------ |:-------------------------------- |:------------------------------------------------------------------------------- |
| `GET`  | `/api/config`                    | Retorna as configurações atuais do usuário (nome, jornada, intervalo e folgas). |
| `PUT`  | `/api/config`                    | Atualiza as configurações no banco SQLite.                                      |
| `GET`  | `/api/registros/:data`           | Busca o registro de ponto de uma data específica (`YYYY-MM-DD`).                |
| `POST` | `/api/registros`                 | Cria ou atualiza (upsert) os horários ou status de folga de um dia.             |
| `GET`  | `/api/historico?ano=YYYY&mes=MM` | Lista todos os registros do mês e calcula o saldo diário e mensal acumulado.    |

---

## Autor

**Jonatan Ricardo Catai** — Curso de Análise e Desenvolvimento de Sistemas (Centro Universitário UniDomBosco).
