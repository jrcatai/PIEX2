# Fluxo de Trabalho

## Tela principal

```mermaid

flowchart TB

A[Abrir sistema] --> B(Dia e horário atual)

B --> C{Dia de trabalho?}
C -->|Não| D[Folga] --> E(Mostrar saldo do mês)

C -->|Sim| F[Registrar entrada] --> G(mostrar estimativa de saída)
G --> H[Registrar intervalo] --> I(mostrar estimativa de saída)
I --> J[Registrar volta intervalo] --> K(mostrar estimativa de saída)
K --> L[Registrar saída] --> M(mostrar)

M --> N(horas trabalhadas)
M --> O(Saldo do dia)
M --> P(Saldo do Mẽs)
```

## Tela Histórico

```mermaid
flowchart TB
A[Mês atual] --> B[Escolher ano] --> C[Escolher mês] --> D(Visualizar) --> E[Editar]
E -->  F[Escolher dia] --> G{Folga?}
G --> |Sim|H[Recalcular mês] --> D
G --> |Não|I[Recalcular dia] --> J[Recalcular mês] --> D
```



## Tela Configuração

```mermaid
flowchart TB
C1[Jornada] --> C2[Duração intervalo] --> C3[Dias folga]
```

## Fluxo de telas

```mermaid
flowchart TB
A{Tela inicial} --> B[Jornada] 
A --> C[Histórico]
A --> D[Configuração]
```
