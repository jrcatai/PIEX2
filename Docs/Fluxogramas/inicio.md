# Fluxo de Trabalho

## Tela principal

```mermaid

flowchart TB

A[Abrir sistema] --> B(Dia e horário atual) --> B1{Há registro?}
B1 --> |Sim|B2{a saída foi registrada?}
B2 --> |Sim|M
B2 --> |Não|B3[Apresentar próximo registro a ser preenchido]
B1 --> |Não|C{Dia de trabalho?}
C -->|Não| D[Folga] --> E(Mostrar saldo do mês)

C -->|Sim| F[Registrar entrada] --> G(Mostrar estimativa de saída)
G --> H[Registrar intervalo] --> I(Mostrar estimativa de saída)
I --> J[Registrar volta intervalo] --> K(Mostrar estimativa de saída)
K --> L[Registrar saída] --> M(Mostrar saldo do dia)

```

## Tela Histórico

```mermaid
flowchart TB
A[Mês atual] --> C(Visualizar relatório)  --> F[Escolher dia] --> E[Editar] 
E --> G{Tipo de dia?}
G --> H[Trabalho] --> M{Há registro?}
M --> |Sim|N(Mostrar registros) --> S{Qual editar?}
S --> O
S --> P
S --> Q
S --> R
S --> C
M --> |Não|O[Registrar entrada] --> P[Entrada intervalo] --> Q[Volta intervalo] --> R[Saída] --> I[Recalcular dia] --> J[Recalcular mês] --> C
G --> L[Folga] --> I 
```



## Tela Configuração

```mermaid
flowchart TB
C1[Jornada] --> C2[Duração intervalo] --> C3[Dias folga]
```

## Fluxo de telas

```mermaid
flowchart TB
A{Tela inicial} --> B[Registro] 
A --> C[Histórico]
A --> D[Configuração]
```
