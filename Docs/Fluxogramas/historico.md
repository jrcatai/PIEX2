
# Tela Histórico

```mermaid
flowchart TB
A[Mês atual] --> B[Escolher ano] --> C[Escolher mês] --> D[Visualizar] --> E[Editar]
E -->  F[Escolher dia] --> G{Folga?}
G --> |Sim|H[Recalcular mês] --> D
G --> |Não|I[Recalcular dia] --> J[Recalcular mês] --> D
```
