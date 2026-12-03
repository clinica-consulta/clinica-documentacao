---
title: "Plano de execução e evidências — Projeto Integrador II"
subtitle: "Gestão de Consultas: monitoramento e análise das faltas em consultas médicas"
---

<div class="capa">

# Plano de execução e evidências

## Projeto Integrador II · DevOps, Ciência de Dados e Computação em Nuvem

### Gestão de Consultas: monitoramento e análise das faltas em consultas médicas

| | |
|---|---|
| **Instituição** | SENAI |
| **Equipe** | Marco Antônio (@mocotoTonin) · João Alexandre (@joaoalex4ndr3) · Rafaela Silva da Paz (@Blightpb) · Luis Felipe Correia (@LuisFelipeCorreia) · Tuanny Thomazelli (@TuannyThomazelli) |
| **Versão entregue** | API v1.16.0 · Interface v1.12.0 |
| **Data** | dezembro de 2026 |
| **Repositórios** | [clinica-backend](https://github.com/clinica-consulta/clinica-backend) (API, dados, pipeline) · [clinica-frontend](https://github.com/clinica-consulta/clinica-frontend) (site) · [clinica-documentacao](https://github.com/clinica-consulta/clinica-documentacao) (este documento) |
| **Acesso** | Site na AWS: <http://13.216.203.5> (espelho: <https://gestao-consultas.vercel.app>) · API: <https://clinica-senai-api.onrender.com/api/health> |
| **Fonte editável** | `docs/plano-projeto-integrador-ii.md` (este PDF é gerado a partir dela por `docs/gerar-pdf.js`) |

</div>

## Sumário

1. Visão geral
2. Etapa 1 — Problema, usuário e escopo
3. Etapa 2 — Dados e arquitetura
4. Etapa 3 — Implementação e versionamento
5. Etapa 4 — Entrega automatizada e nuvem
6. Etapa 5 — Análise, indicadores e demonstração
7. Extensão opcional: automação (sensores da clínica)
8. Critérios de aceite: planejado × obtido
9. Matriz de evidências por critério de avaliação
10. Checklist de entrega
11. Riscos, custos e limitações
12. Retrospectiva e melhorias
13. Onde está cada evidência

---

## 1. Visão geral

A **Gestão de Consultas** é uma plataforma web (já em produção) para agendamento de consultas em clínicas médicas, com quatro perfis:
paciente, recepção, profissional e administrador. No Projeto Integrador II, a equipe transformou a plataforma em um
**serviço de monitoramento e análise de um processo**: o **comparecimento às consultas**. O ativo monitorado é a **agenda dos médicos**
(cada horário é capacidade da clínica) e, como extensão opcional, a **geladeira de vacinas** da clínica.

**Fluxo implementado (o fluxo mínimo exigido pelo guia):**

```mermaid
flowchart TB
    F["Fonte de dados<br/>CSV do sistema legado<br/>Planilha da recepção<br/>Consultas da plataforma"] --> I["Ingestão<br/>POST /api/dados/importacoes<br/>npm run dados:importar"]
    I --> T["Tratamento e<br/>armazenamento<br/>validação · limpeza<br/>MongoDB Atlas"]
    T --> A["Análise e indicadores<br/>GET /api/indicadores<br/>Python: estatística e modelo"]
    A --> S["API e aplicação<br/>Painel Indicadores e dados"]
    S --> N["Nuvem<br/>AWS EC2 · Render · Atlas<br/>imagem no GHCR"]
    N --> L["Logs e feedback<br/>logs JSON · health · métricas<br/>monitoramento · alertas"]
    L -. melhoria contínua .-> F
```

---

## 2. Etapa 1 — Problema, usuário e escopo

### 2.1 Problema

Faltas sem aviso ("no-show") são um dos maiores desperdícios de uma clínica: o médico fica parado, outro paciente deixou de ser atendido
e, na consulta particular, a receita se perde. Na literatura de atenção ambulatorial, o absenteísmo costuma ficar entre 10% e 30%.
Na clínica, o histórico de atendimentos estava espalhado entre o **sistema antigo** (até agosto) e uma **planilha da recepção**
(a partir de setembro), em formatos diferentes, com erros de digitação e duplicidades. Ninguém sabia responder com números:

### 2.2 Usuário e perguntas

| Usuário que decide | Perguntas que a solução responde | Decisão que o número apoia |
|---|---|---|
| **Administrador / coordenação da clínica** | Qual a taxa de faltas? Em quais especialidades e dias? Quanto dinheiro se perde? | Onde reforçar lembretes; quando abrir mais vagas (overbooking controlado) |
| **Recepção** | Quais consultas têm mais risco de falta? A confirmação funciona? | Para quem ligar antes da consulta |
| **Equipe técnica** | Os dados importados são confiáveis? O serviço está no ar? Qual versão? | Corrigir a origem dos dados; recuperar o serviço |

### 2.3 Valor esperado

- Reduzir o absenteísmo abaixo da **meta de 15%**, priorizando contato com as consultas de maior risco.
- Medir o efeito do **pedido de confirmação** que a plataforma já envia.
- Dar visibilidade à **receita perdida** com faltas em consultas particulares.
- Ter um histórico **único, limpo e auditável**, em vez de planilhas soltas.

### 2.4 Escopo

| Dentro do escopo (fluxo principal priorizado) | Fora do escopo |
|---|---|
| Importação de CSV de duas origens, com validação e rejeição com motivo | Integração direta com o banco do sistema antigo |
| Armazenamento no MongoDB Atlas com trilha de auditoria por lote | Data warehouse ou ferramenta de BI externa |
| 5 indicadores com fórmula, fonte e interpretação; filtros e alertas | Envio automático de SMS/WhatsApp para pacientes de risco |
| Análise estatística em Python e modelo de risco de falta | Uso do modelo para negar ou cobrar atendimento |
| API e painel na nuvem, com pipeline de CI/CD, logs e métricas | Alta disponibilidade (plano pago, múltiplas regiões) |
| **Extensão opcional:** telemetria simulada da geladeira de vacinas | Conexão com equipamento real |

### 2.5 Backlog

O trabalho foi organizado como épico e issues no padrão da equipe, no [quadro do projeto](https://github.com/orgs/clinica-consulta/projects/3):

| Issue | Entrega |
|---|---|
| [#95](https://github.com/clinica-consulta/clinica-backend/issues/95) | **Épico PI2-00:** dados, nuvem e DevOps |
| [#96](https://github.com/clinica-consulta/clinica-backend/issues/96) | PI2-01: ingestão de CSV com validação e rejeição com motivo |
| [#97](https://github.com/clinica-consulta/clinica-backend/issues/97) | PI2-02: indicadores com fórmula, fonte e interpretação |
| [#98](https://github.com/clinica-consulta/clinica-backend/issues/98) | PI2-03: análise exploratória em Python |
| [#99](https://github.com/clinica-consulta/clinica-backend/issues/99) | PI2-04: observabilidade (logs, health check, métricas) |
| [#100](https://github.com/clinica-consulta/clinica-backend/issues/100) | PI2-05: Docker e ambiente reproduzível |
| [#101](https://github.com/clinica-consulta/clinica-backend/issues/101) | PI2-06: pipeline de CI/CD |
| [#102](https://github.com/clinica-consulta/clinica-backend/issues/102) | PI2-07: telemetria de sensores (opcional) |

---

## 3. Etapa 2 — Dados e arquitetura

### 3.1 Origem, formato, frequência, volume e qualidade

| Fonte | Formato | Frequência | Volume | Qualidade observada |
|---|---|---|---|---|
| Sistema legado (jun–ago/2026) · `data/sample/historico-sistema-legado.csv` | CSV `,`, datas `AAAA-MM-DD` | carga única (migração) | 1.242 linhas | 33 rejeitadas (2,7%) |
| Planilha da recepção (set–nov/2026) · `data/sample/historico-planilha-recepcao.csv` | CSV do Excel `;`, `DD/MM/AAAA`, `R$ 250,00` | mensal | 1.613 linhas | 42 rejeitadas (2,6%) |
| Consultas da plataforma · coleção `consultas` | documentos MongoDB | contínua | cresce com o uso | validadas pela própria API |
| Sensores (opcional) · `POST /api/telemetria` | JSON | a cada 10 s | ~8.600 leituras/dia | faixa física validada |

Os dados históricos são **sintéticos e anonimizados** (sem nome, CPF ou contato), gerados com semente fixa por
`scripts/gerar-dados-sinteticos.js` — o guia recomenda dados sintéticos e a LGPD trata dados de saúde como sensíveis
([decisão 001](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/001-fonte-de-dados-sinteticos.md)).
Cada registro tem **identificador** (`id_registro`), **data** (agendamento e consulta) e **origem** (coluna `origem` + lote de importação).

### 3.2 Transformações

| Etapa | O que faz | Exemplo |
|---|---|---|
| Leitura | detecta separador `,`/`;`, remove BOM e espaços | planilha do Excel lida sem configuração |
| Padronização | datas para ISO, valores para número, sinônimos para o vocabulário oficial | `05/10/2026` → `2026-10-05`; `R$ 1.250,50` → `1250.5`; `falta` → `Não compareceu`; `CLINICA GERAL` → `Clínica geral` |
| Validação | 15 regras com código de motivo (datas inexistentes, agendamento após a consulta, consulta futura "realizada", especialidade fora do catálogo, duplicidade...) | `2026-02-30` → `DATA_INVALIDA` |
| Ausentes | campos opcionais vazios viram nulo, sem descartar a linha | idade ausente em 4,1% |
| Derivação | antecedência em dias, dia da semana, mês, turno, faixa etária, particular | agendado 01/10, consulta 10/10 → 9 dias |
| Agregação | contagens e taxas por especialidade, mês, dia e faixa de antecedência | absenteísmo por especialidade |

Regra de ouro: **o que é ambíguo é rejeitado com motivo, nunca corrigido por suposição**
([decisão 003](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/003-rejeitar-registros-invalidos.md)).
Reimportar o mesmo arquivo é recusado (hash SHA-256) e identificadores repetidos são rejeitados, então a carga é **idempotente**.

### 3.3 Modelo de armazenamento (MongoDB Atlas)

```mermaid
erDiagram
    LOTES_IMPORTACAO ||--o{ ATENDIMENTOS_HISTORICO : "gera"
    USUARIOS ||--o{ LOTES_IMPORTACAO : "importa"
    PACIENTES ||--o{ CONSULTAS : "agenda"
    PROFISSIONAIS ||--o{ CONSULTAS : "atende"
    LOTES_IMPORTACAO {
        ObjectId _id
        string arquivo
        string origem
        string hashSha256
        string status
        int linhasLidas
        int aceitas
        int rejeitadas
        map porMotivo
        array rejeicoes
    }
    ATENDIMENTOS_HISTORICO {
        string codigo UK
        string origem
        ObjectId lote FK
        string dataAgendamento
        string dataConsulta
        string especialidade
        string status
        bool confirmouPresenca
        number valor
        int antecedenciaDias
    }
    CONSULTAS {
        string codigo UK
        string data
        string status
        string respostaConfirmacao
    }
    TELEMETRIA {
        string dispositivo
        string tipo
        number valor
        date medidoEm
        bool foraDoLimite
    }
```

Índices: `codigo` (único), `dataConsulta`, `especialidade + dataConsulta`, `lote`; telemetria com TTL de 30 dias.
Consultas documentadas em [docs/dados.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md#4-armazenamento-mongodb-atlas).

### 3.4 Arquitetura

```mermaid
flowchart TB
    subgraph Usuarios[Usuários]
        ADM[Administrador / Recepção]
        PAC[Paciente]
    end
    subgraph AWS[AWS Academy · EC2 us-east-1]
        WEB[Site React · TanStack Start em Docker<br/>página Indicadores e dados<br/>Elastic IP 13.216.203.5]
    end
    subgraph Render
        API[API Node.js · Express<br/>/api/indicadores · /api/dados<br/>/api/health · /api/metricas]
    end
    subgraph Atlas[MongoDB Atlas]
        DB[(consultas · atendimentos_historico<br/>lotes_importacao · telemetria)]
    end
    subgraph GitHub
        GA[GitHub Actions<br/>CI/CD · CodeQL · monitoramento]
        GHCR[(GHCR<br/>imagem versionada)]
    end
    CSV[CSV: sistema legado<br/>e planilha] --> API
    SENS[Simulador de sensores] -->|X-Dispositivo-Token| API
    ADM --> WEB
    PAC --> WEB
    WEB -->|HTTPS + JWT| API
    API --> DB
    GA -->|build e smoke test| GHCR
    GA -->|confere commit no ar| API
    GA -. push na main .-> Render
    WEB -. a cada 5 min: git fetch + docker build .-> GitHub
```

### 3.5 Variáveis de ambiente e dependências

| Variável | Uso | Onde fica |
|---|---|---|
| `MONGODB_URI` | conexão com o Atlas | painel do Render (secreta) |
| `JWT_SECRET` | assinatura dos logins | gerada pelo Render |
| `DISPOSITIVO_TOKEN` | autenticação dos sensores | gerada pelo Render |
| `CORS_ORIGIN`, `FRONTEND_URL` | site autorizado | painel do Render |
| `LOG_LEVEL`, `AMBIENTE` | observabilidade | `render.yaml` |
| `ADMIN_SENHA`, `STRIPE_*`, `BREVO_API_KEY` | setup, pagamentos, e-mail | painel do Render (secretas) |

Nenhum segredo está no código: modelo sem valores em `.env.example`, configuração em `render.yaml`.
Dependências de produção: express 5, mongoose 9, csv-parse 7, jsonwebtoken, bcryptjs, stripe, nodemailer.
Análise: pandas, numpy, scipy, scikit-learn, matplotlib (`analise/requirements.txt`, versões fixas).

### 3.6 Critérios de aceite (definidos no planejamento)

| # | Critério |
|---|---|
| CA1 | Ao importar um arquivo válido, os registros aparecem no banco e ficam disponíveis para consulta. |
| CA2 | Linha com data inválida, duplicidade ou valor fora do domínio é rejeitada com o motivo registrado. |
| CA3 | O painel permite filtrar período, especialidade e fonte e exibe pelo menos dois indicadores calculados. |
| CA4 | O serviço roda seguindo o README e tem URL pública e health check. |
| CA5 | Uma alteração no código dispara o pipeline; com testes aprovados, gera versão identificável (tag, imagem e commit no ar). |
| CA6 | A equipe mostra um log de erro e explica como investigar e recuperar o serviço. |
| CA7 | Os indicadores da API batem com uma verificação independente (Python). |
| CA8 (opcional) | Leitura de temperatura fora de 2–8 °C gera alerta para a equipe. |

---

## 4. Etapa 3 — Implementação e versionamento

| Prática | Como foi aplicada | Evidência |
|---|---|---|
| Git Flow | `feature/` → PR para `develop` → `release/1.16.0` → `main` + tag | [PR da feature](https://github.com/clinica-consulta/clinica-backend/pull/103) · [releases](https://github.com/clinica-consulta/clinica-backend/releases) |
| Commits pequenos e claros | um commit por assunto, padrão `tipo: descrição`, assinados (Verified) | [histórico](https://github.com/clinica-consulta/clinica-backend/commits/main) |
| Configuração separada do código | variáveis de ambiente; `.env` no `.gitignore`; `.env.example` | [`.env.example`](https://github.com/clinica-consulta/clinica-backend/blob/main/.env.example) |
| Validação de entrada | 15 regras no CSV; validação da telemetria; filtros da API | `src/dados/validacao.js` |
| Tratamento de erros | erros de negócio com mensagem clara; erro inesperado vai para o log com `requestId` e volta como `codigoErro` | `src/middlewares/erros.js` |
| Testes do fluxo crítico | **103 testes**: 29 unitários (regras de dados e indicadores) e 74 de integração (API completa com MongoDB, incluindo o fluxo CSV → banco → indicadores) · cobertura de linhas **92%** | `tests/` · artefato `resultado-testes` |
| Instalar, executar e verificar | README + `docs/operacao.md` (local, Docker e nuvem) | [README](https://github.com/clinica-consulta/clinica-backend#readme) |

```text
src/
├── dados/            validacao.js · indicadores.js · ingestaoService.js
├── observabilidade/  logger.js · metricas.js · versao.js
├── controllers/      dadosController · saudeController · telemetriaController …
scripts/              gerar-dados-sinteticos.js · dados.js · simulador-sensores.js
data/sample/          CSV de entrada (2 origens)
analise/              analise_atendimentos.py · resultados/
tests/                dados.test.js · pipeline.test.js · api.test.js
.github/workflows/    ci.yml · release.yml · codeql.yml · monitoramento.yml
Dockerfile · docker-compose.yml · render.yaml · .env.example
```

---

## 5. Etapa 4 — Entrega automatizada e nuvem

### 5.1 Pipeline (GitHub Actions)

```mermaid
flowchart LR
    P[push / pull request] --> Q[Lint e dependências<br/>ESLint · npm audit]
    P --> S[Segredos<br/>gitleaks no histórico]
    P --> T[Testes e cobertura<br/>MongoDB no job]
    P --> D[Dados<br/>esquema e qualidade · Python<br/>conferência com a API]
    Q --> I[Imagem Docker<br/>build + smoke test<br/>health · versão · commit]
    S --> I
    T --> I
    D --> I
    I -->|main| G[Publica no GHCR<br/>:1.16.0 · :sha · :latest]
    G --> R[Implantação no Render<br/>espera o commit no ar]
    TAG[tag v1.16.0] --> REL[Release + imagem da versão]
```

| Verificação | Bloqueia? | Onde |
|---|---|---|
| ESLint (análise estática) | sim | job *Lint e dependências* |
| `npm audit --omit=dev --audit-level=high` | sim | idem |
| gitleaks (segredos em todo o histórico) | sim | job *Detecção de segredos* |
| 103 testes + cobertura | sim | job *Testes e cobertura* |
| Esquema e qualidade dos CSV (rejeição ≤ 10%) | sim | job *Qualidade dos dados e análise* |
| Conferência Python × API dos indicadores | sim | idem |
| Build da imagem e smoke test do `/api/health` | sim | job *Imagem Docker e smoke test* |
| CodeQL (`security-extended`) | alerta de segurança | workflow *CodeQL* |
| Proteção da `main` exigindo os checks verdes para o merge | sim, quando ativada | *Settings → Branches* do repositório |

Execuções: [CI/CD na main](https://github.com/clinica-consulta/clinica-backend/actions/workflows/ci.yml) · [Release v1.16.0](https://github.com/clinica-consulta/clinica-backend/actions/workflows/release.yml) · [todas](https://github.com/clinica-consulta/clinica-backend/actions).
O pipeline já mostrou valor: o smoke test da imagem achou um **bug real no setup** (a API não subia em banco vazio), corrigido
no commit `fix: setup não quebra em banco novo` antes de chegar à produção.

### 5.2 Empacotamento e execução reproduzível

- `Dockerfile` multi-stage, `node:22-alpine`, só dependências de produção (`npm ci --omit=dev`), **usuário sem root**, `HEALTHCHECK`,
  versão e commit gravados na imagem.
- `docker-compose.yml` sobe **banco + API** e, por perfis, o **importador de dados** e o **simulador de sensores**.
- Imagem publicada: `ghcr.io/clinica-consulta/clinica-backend:1.16.0`.

### 5.3 Nuvem

| Camada | Serviço | Configuração |
|---|---|---|
| API | Render (Web Service) | `render.yaml` (infraestrutura como código): `npm ci`, `healthCheckPath: /api/health`, variáveis |
| Banco | MongoDB Atlas M0 | usuário dedicado e lista de IPs |
| Site | **AWS EC2** (AWS Academy, us-east-1, t3.small, Amazon Linux 2023) | container Docker na porta 80, Elastic IP `13.216.203.5`, grupo de segurança só com HTTP público e SSH pelo EC2 Instance Connect; o script `deploy/aws/user-data.sh` atualiza o site a cada commit na `main`. Espelho na Vercel |
| Imagens | GitHub Container Registry | publicadas pelo pipeline |

Iniciar, testar e desligar o ambiente: [docs/operacao.md §2](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md#2-iniciar-testar-e-desligar).
Passo a passo da AWS: [clinica-frontend/docs/deploy-aws.md](https://github.com/clinica-consulta/clinica-frontend/blob/main/docs/deploy-aws.md). Justificativa e alternativas: [decisão 004](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/004-nuvem-paas-render-atlas-vercel.md).

### 5.4 Versão identificável e retorno à versão anterior

A versão no ar é verificável por qualquer pessoa:

```json
GET https://clinica-senai-api.onrender.com/api/health
{ "status": "ok", "versao": "1.16.0", "commit": "<sha do merge>", "ambiente": "render",
  "banco": { "estado": "conectado", "latenciaMs": 3 } }
```

| Situação | Recuperação |
|---|---|
| Deploy novo com problema | Render → *Events* → **Rollback** para o deploy anterior (~1 min) |
| Correção de código | `git revert` em `hotfix/` → pipeline → deploy |
| Provedor indisponível | `docker run ghcr.io/clinica-consulta/clinica-backend:1.15.0` em outro host |
| Site na AWS com problema | na EC2: `REF=v1.12.0` em `/etc/site.env` e `sudo systemctl start atualizar-site` (monta e sobe a versão anterior) |
| Importação errada | remover o lote (`lote: <id>`) e reimportar o CSV corrigido |

---

## 6. Etapa 5 — Análise, indicadores e demonstração

### 6.1 Indicadores (fórmula, fonte e interpretação)

Calculados pela API (`GET /api/indicadores`), exibidos no painel **Indicadores e dados** e conferidos em Python. Valores com os dois arquivos de exemplo
(2.779 registros válidos, jun–nov/2026):

| Indicador | Fórmula | Fonte | Valor | Interpretação |
|---|---|---|---|---|
| **Taxa de absenteísmo** | faltas ÷ (realizadas + faltas) × 100 | status das consultas encerradas | **13,0%** | dentro da meta de 15% no geral, mas 4 especialidades estão acima |
| **Taxa de cancelamento** | canceladas ÷ total × 100 | status | **7,7%** | cancelamento libera vaga para a lista de espera; falta não |
| **Antecedência média** | média(data da consulta − data do agendamento) | datas | **9,2 dias** | agendamentos longos concentram as faltas (ver 6.2) |
| **Efeito da confirmação** | absenteísmo sem confirmação − com confirmação | confirmação + status | **17,2 p.p.** | 23,8% de faltas sem confirmar × 6,6% confirmando |
| **Receita perdida com faltas** | Σ valor das particulares com falta | valor + convênio + status | **R$ 27.660** | impacto financeiro direto das faltas |
| **Conformidade da geladeira** (opcional) | leituras na faixa 2–8 °C ÷ total × 100 | telemetria | ao vivo | % do tempo com vacinas na temperatura segura |

**Alerta automático:** especialidade com absenteísmo acima de 20% e amostra mínima de 20 consultas → **Psiquiatria (21,1%)**.

### 6.2 O que os dados mostram

![Absenteísmo por antecedência](img/absenteismo-antecedencia.png)

- **Antecedência:** 7,4% de faltas com até 2 dias de antecedência e **24,0% com 15 dias ou mais** (qui-quadrado, p < 0,001).

![Absenteísmo por confirmação](img/absenteismo-confirmacao.png)

- **Confirmação:** quem confirma falta 6,6%; quem não confirma, 23,8% (p < 0,001; razão de chance 0,24 no modelo).

![Absenteísmo por especialidade](img/absenteismo-especialidade.png)

| Especialidade | Consultas | Realizadas | Faltas | Canceladas | Absenteísmo |
|---|---|---|---|---|---|
| Psiquiatria | 170 | 127 | 34 | 9 | 21,1% |
| Dermatologia | 253 | 194 | 45 | 14 | 18,8% |
| Oftalmologia | 200 | 153 | 33 | 14 | 17,7% |
| Endocrinologia | 149 | 115 | 23 | 11 | 16,7% |
| Ortopedia | 218 | 171 | 29 | 18 | 14,5% |
| Cardiologia | 300 | 243 | 34 | 23 | 12,3% |
| Clínica geral | 613 | 500 | 70 | 43 | 12,3% |
| Otorrinolaringologia | 117 | 94 | 13 | 10 | 12,1% |
| Urologia | 94 | 74 | 8 | 12 | 9,8% |
| Pediatria | 309 | 254 | 21 | 34 | 7,6% |
| Neurologia | 118 | 98 | 8 | 12 | 7,5% |
| Ginecologia | 238 | 209 | 15 | 14 | 6,7% |

![Série mensal](img/serie-mensal.png)

- **Dia da semana:** sexta-feira tem a maior taxa (15,4%) e quarta a menor (10,1%).
- **Faixa etária:** adultos de 18 a 59 anos faltam mais (16–17%) que crianças (7,6%) e idosos (9,4%).
- **Modelo de risco (regressão logística):** AUC **0,725** em dados de teste (1.795 consultas de treino, 770 de teste). Cada 7 dias a mais
  de antecedência multiplicam a chance de falta por 1,4. Uso proposto: **ordenar a lista de ligações da recepção**, nunca negar atendimento.

### 6.3 Qualidade dos dados

![Motivos de rejeição](img/qualidade-rejeicoes.png)

2.855 linhas lidas · 2.779 aceitas · **76 rejeitadas (2,7%)** · idade ausente em 4,1% (mantida como nula). Cada rejeição tem linha,
identificador e motivo no lote, visíveis no painel e em `GET /api/dados/importacoes/:id`.

### 6.4 Decisões e limitações

As escolhas técnicas estão registradas em 8 ADRs ([docs/decisoes](https://github.com/clinica-consulta/clinica-backend/tree/main/docs/decisoes)).
Limitações assumidas:

- Dados **sintéticos**: os números demonstram o método, não a realidade de uma clínica específica.
- **Associação não é causalidade:** quem confirma pode ser um paciente mais organizado.
- Indicadores calculados em memória: adequado até dezenas de milhares de registros (evolução: agregações no MongoDB).
- Plano grátis do Render **hiberna** após 15 min (primeira requisição lenta).

### 6.5 Logs, métricas e alertas

| Recurso | Evidência |
|---|---|
| Logs JSON com `requestId` | painel de logs do Render; `docker compose logs api` |
| Health check | <https://clinica-senai-api.onrender.com/api/health> |
| Métricas | `GET /api/metricas` (administrador): requisições por classe, taxa de erro 5xx, latência p50/p95/p99, últimos erros |
| Monitoramento sintético | workflow *Monitoramento* a cada 3 h; abre issue "Incidente" se cair ([execuções](https://github.com/clinica-consulta/clinica-backend/actions/workflows/monitoramento.yml)) |
| Alertas de negócio | especialidade acima de 20% de faltas; geladeira fora da faixa |

Procedimento de diagnóstico passo a passo: [docs/operacao.md §5](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md#5-diagnóstico-de-uma-falha-roteiro).

---

## 7. Extensão opcional: automação (sensores da clínica)

| Nível do guia | O que foi feito | Evidência |
|---|---|---|
| Básico | simulador de sensores gerando leituras periódicas | `scripts/simulador-sensores.js`; serviço `simulador` no compose |
| **Intermediário** | **API de dispositivo** com token, mensagens em lote, tipos e faixas documentados e tratamento de falhas | `POST /api/telemetria`; [docs/dados.md §7](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md#7-telemetria-dos-sensores-extensão-opcional-de-automação) |

- **Integração ao fluxo principal:** leituras ficam no mesmo Atlas, aparecem no mesmo painel e um valor fora da faixa gera **aviso no sistema de
  notificações** da equipe (o mesmo usado para consultas).
- **Segurança:** dados 100% sintéticos; o endpoint só **lê** dados e nunca comanda equipamento; token comparado em tempo constante;
  sem `DISPOSITIVO_TOKEN` a extensão fica desligada sem afetar o resto ([decisão 008](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/008-automacao-telemetria.md)).
- **Valor:** vacina fora de 2–8 °C perde eficácia; a conformidade (% do tempo na faixa) vira um indicador de qualidade da clínica.

---

## 8. Critérios de aceite: planejado × obtido

| # | Critério | Resultado | Evidência |
|---|---|---|---|
| CA1 | Importação válida aparece no banco | ✅ atendido | teste *importa o CSV, grava os aceitos e registra o lote* · painel → lotes |
| CA2 | Linha inválida rejeitada com motivo | ✅ atendido | 11 testes de regra + 76 rejeições nos arquivos de exemplo |
| CA3 | Filtros e ≥ 2 indicadores no painel | ✅ atendido (5 indicadores) | página **Indicadores e dados**; teste de filtros |
| CA4 | Executável pelo README, com URL e health check | ✅ atendido | `docker compose up`; `/api/health` público |
| CA5 | Alteração dispara pipeline e gera versão identificável | ✅ atendido | [PR](https://github.com/clinica-consulta/clinica-backend/pull/103) com checks · tag `v1.16.0` · imagem `:1.16.0` · commit no `/api/health` |
| CA6 | Log de erro e procedimento de recuperação | ✅ atendido | demonstração do CSV com cabeçalho errado; `docs/operacao.md` |
| CA7 | Indicadores conferidos de forma independente | ✅ atendido | job de dados: Python 13,0% = API 13,0% |
| CA8 | Alerta da geladeira (opcional) | ✅ atendido | teste *alerta a equipe quando a geladeira sai da faixa* |

---

## 9. Matriz de evidências por critério de avaliação

| Critério (peso) | O que o avaliador verifica | Onde está |
|---|---|---|
| **Problema, valor e requisitos (20%)** | problema, usuário, valor, escopo, critérios de aceite | §2 e §3.6 deste documento · issues [#95–#102](https://github.com/clinica-consulta/clinica-backend/issues?q=PI2) |
| **Dados e indicadores (20%)** | origem, qualidade, tratamento, ≥ 2 indicadores, interpretação | §3.1–3.3 e §6 · [docs/dados.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md) · [`data/sample/`](https://github.com/clinica-consulta/clinica-backend/tree/main/data/sample) · [relatório Python](https://github.com/clinica-consulta/clinica-backend/blob/main/analise/resultados/relatorio.md) |
| **Aplicação e nuvem (20%)** | serviço funcionando, armazenamento, configuração, implantação acessível | <http://13.216.203.5> (AWS EC2) · [`/api/health`](https://clinica-senai-api.onrender.com/api/health) · [`render.yaml`](https://github.com/clinica-consulta/clinica-backend/blob/main/render.yaml) · §5.3 |
| **DevOps e qualidade (25%)** | Git, pipeline, testes, análise, artefato, versão, recuperação | [workflows](https://github.com/clinica-consulta/clinica-backend/tree/main/.github/workflows) · [execuções](https://github.com/clinica-consulta/clinica-backend/actions) · [imagem](https://github.com/clinica-consulta/clinica-backend/pkgs/container/clinica-backend) · [release v1.16.0](https://github.com/clinica-consulta/clinica-backend/releases/tag/v1.16.0) · [operacao.md §6](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md#6-recuperação-voltar-para-a-versão-anterior) |
| **Documentação e demonstração (10%)** | README, PDF, evidências, demonstração reproduzível | este PDF (`docs/plano-projeto-integrador-ii.pdf` nos repositórios de documentação e da API) · [README da API](https://github.com/clinica-consulta/clinica-backend#readme) · §13 |
| **Automação industrial (bônus 10%)** | integração segura e valor adicional | §7 · [decisão 008](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/008-automacao-telemetria.md) |

**Itens verificáveis automaticamente (guia §3):**

| Verificação automática | Como comprovar |
|---|---|
| Presença e abertura do PDF | `docs/plano-projeto-integrador-ii.pdf` (workflow *Documentação* confere que o PDF existe e abre) |
| Build, testes unitários e do fluxo principal | job *Testes e cobertura* |
| Lint, análise estática, vulnerabilidades e segredos | jobs *Lint e dependências*, *Detecção de segredos* e workflow *CodeQL* |
| Pipeline existente e executado com sucesso | aba *Actions* (selo verde no README) |
| Imagem/artefato, health check e endpoint de demonstração | job *Imagem Docker e smoke test*; GHCR; `/api/health` |
| Formato, esquema e qualidade dos dados | job *Qualidade dos dados e análise* (`npm run dados:validar`) |
| Rastreabilidade de versão, commits, tags e artefatos | tag `v1.16.0` = `package.json` = imagem `:1.16.0` = `versao` no `/api/health` |

---

## 10. Checklist de entrega

| Item do guia | Situação |
|---|---|
| `docs/plano-projeto-integrador-ii.pdf` existe, abre e está legível | ✅ |
| README explica instalação, execução, arquitetura e links das evidências | ✅ seção *Projeto Integrador II* no topo do README da API |
| Fonte editável do PDF versionada e atualizada | ✅ `docs/plano-projeto-integrador-ii.md` + `docs/gerar-pdf.js` |
| Problema, usuário, escopo e critérios de aceite definidos | ✅ §2 e §3.6 |
| Dados com origem, formato, validação e tratamento documentados | ✅ §3 e `docs/dados.md` |
| Pelo menos dois indicadores com fórmula e interpretação | ✅ cinco (§6.1) |
| Aplicação/API acessível e conectada ao armazenamento | ✅ Render + Atlas; health check mostra o banco |
| Pipeline executa build, testes e verificações | ✅ `ci.yml` |
| Sem credenciais, tokens ou dados sigilosos no repositório | ✅ gitleaks no pipeline; dados anonimizados |
| Versão implantada identificável e instrução de recuperação | ✅ `/api/health` + `docs/operacao.md §6` |
| Logs ou métricas permitem investigar uma falha | ✅ logs JSON com `requestId`, `/api/metricas` |
| A equipe consegue demonstrar uma alteração passando pelo fluxo | ✅ registrado no [PR #103](https://github.com/clinica-consulta/clinica-backend/pull/103) → release [v1.16.0](https://github.com/clinica-consulta/clinica-backend/releases/tag/v1.16.0) → commit confirmado no `/api/health` pelo pipeline (§4 e §5) |
| Automação industrial segura e documentada (se adotada) | ✅ §7 |
| Apresentação compara resultados com os critérios de aceite | ✅ §8 |

---

## 11. Riscos, custos e limitações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Hibernação do Render na hora da apresentação | alta | médio | abrir `/api/health` 2 min antes; plano B: `docker compose up` local |
| Sessão do AWS Academy encerrada (EC2 parada) | alta | alto | clicar em *Start Lab* antes de apresentar; o container sobe sozinho e o Elastic IP mantém o endereço; espelho na Vercel |
| Arquivo novo com formato inesperado | média | médio | rejeição com motivo; cabeçalho validado; limite de 10% no pipeline |
| Vazamento de segredo | baixa | alto | gitleaks, segredos só no Render, `.env` ignorado |
| Dependência vulnerável | média | alto | `npm audit` bloqueante, Dependabot, CodeQL |
| Deploy quebrado | baixa | alto | smoke test da imagem, health check do Render, rollback |
| Interpretação causal indevida do modelo | média | médio | limitações explícitas; uso só para priorizar contato |

**Custo mensal:** R$ 0 para a equipe (créditos do AWS Academy: a t3.small consome cerca de US$ 0,02 por hora ligada, de um orçamento de US$ 50; Render Free, Atlas M0, GitHub Actions e GHCR). Para produção real:
Render Starter (~US$ 7/mês) para não hibernar e Atlas M10 para backups contínuos.

---

## 12. Retrospectiva e melhorias

**O que funcionou bem**

- Funções puras para validação e indicadores: as mesmas regras servem à API, ao script do pipeline e aos testes.
- O smoke test da imagem pegou um bug real antes da produção.
- A conferência cruzada Python × API deu confiança nos números.

**O que foi difícil**

- Padronizar dois formatos de arquivo (vírgula/ponto e vírgula, datas e moeda) sem "chutar" correções.
- Equilibrar hibernação do plano grátis com o monitoramento.

**Próximos passos**

1. Mostrar o **risco de falta** de cada consulta na agenda da recepção (modelo já treinado).
2. Lembrete extra automático para consultas com mais de 14 dias de antecedência e sem confirmação.
3. Agregações no MongoDB para volumes maiores e painel com comparação entre períodos.
4. Gateway MQTT para sensores reais, mantendo o mesmo contrato de mensagem.

---

## 13. Onde está cada evidência

A apresentação completa do projeto, com o resumo de cada área e os links, está em
[`docs/roteiro-apresentacao.md`](https://github.com/clinica-consulta/clinica-documentacao/blob/main/docs/roteiro-apresentacao.md).

| Evidência | Onde está |
|---|---|
| Problema, valor e escopo | este PDF, §2 · [épico #95](https://github.com/clinica-consulta/clinica-backend/issues/95) e issues #96 a #102 |
| Dados de entrada e rejeições | [`data/sample`](https://github.com/clinica-consulta/clinica-backend/tree/main/data/sample) · painel → *Lotes importados* |
| Indicadores com filtros e alertas | site na AWS → administrador → **Indicadores e dados** (<http://13.216.203.5/administrador/indicadores>) |
| Análise estatística e modelo | [`analise/resultados/relatorio.md`](https://github.com/clinica-consulta/clinica-backend/blob/main/analise/resultados/relatorio.md) · §6 |
| Site na nuvem | AWS EC2 (<http://13.216.203.5>) · [`deploy/aws/user-data.sh`](https://github.com/clinica-consulta/clinica-frontend/blob/main/deploy/aws/user-data.sh) |
| API em produção, versão e commit | <https://clinica-senai-api.onrender.com/api/health> · [`render.yaml`](https://github.com/clinica-consulta/clinica-backend/blob/main/render.yaml) |
| Pipeline (código) | `.github/workflows` da [API](https://github.com/clinica-consulta/clinica-backend/tree/main/.github/workflows), do [site](https://github.com/clinica-consulta/clinica-frontend/tree/main/.github/workflows) e da [documentação](https://github.com/clinica-consulta/clinica-documentacao/tree/main/.github/workflows) |
| Pipeline (execuções) | [Actions da API](https://github.com/clinica-consulta/clinica-backend/actions) · [Actions do site](https://github.com/clinica-consulta/clinica-frontend/actions) |
| Versões e imagem | [release v1.16.0](https://github.com/clinica-consulta/clinica-backend/releases/tag/v1.16.0) · [release do site v1.12.1](https://github.com/clinica-consulta/clinica-frontend/releases/tag/v1.12.1) · [imagem no GHCR](https://github.com/clinica-consulta/clinica-backend/pkgs/container/clinica-backend) |
| Logs, métricas e recuperação | [`docs/operacao.md`](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md) · `/api/metricas` · workflow *Monitoramento* |
| Decisões técnicas | [`docs/decisoes`](https://github.com/clinica-consulta/clinica-backend/tree/main/docs/decisoes) |
| Sensores (automação opcional) | §7 · [`scripts/simulador-sensores.js`](https://github.com/clinica-consulta/clinica-backend/blob/main/scripts/simulador-sensores.js) · painel → *Sensores da clínica* |
