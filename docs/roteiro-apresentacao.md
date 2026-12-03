# Apresentação do Projeto Integrador II — Gestão de Consultas

**DevOps, Ciência de Dados e Computação em Nuvem**

A Gestão de Consultas passou a monitorar e analisar o **comparecimento às consultas** de uma clínica. O histórico de atendimentos,
que estava dividido entre o sistema antigo e uma planilha da recepção, é importado, validado e guardado na nuvem; a partir dele a
plataforma calcula indicadores de faltas, explica o que os números significam e alerta a equipe quando algo sai do esperado.
Todo o caminho, do código à produção, passa por um pipeline automatizado com testes, verificações de segurança e versão identificável.

O fluxo completo é: **fonte de dados → ingestão → tratamento e armazenamento → indicadores → API e painel → nuvem → logs e feedback**.

## Onde está cada coisa

| Item | Onde está |
|---|---|
| **Plano de execução e evidências (PDF obrigatório)** | [`docs/plano-projeto-integrador-ii.pdf`](plano-projeto-integrador-ii.pdf) neste repositório e em [clinica-backend/docs](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/plano-projeto-integrador-ii.pdf) |
| Fonte editável do PDF | [`docs/plano-projeto-integrador-ii.md`](plano-projeto-integrador-ii.md), gerada em PDF por [`docs/gerar-pdf.js`](gerar-pdf.js) |
| Resumo das evidências para avaliação | topo do [README da API](https://github.com/clinica-consulta/clinica-backend#readme) |
| **Site na AWS (EC2 da AWS Academy)** | <http://13.216.203.5> · espelho em <https://gestao-consultas.vercel.app> |
| Painel de indicadores | site → administrador → **Indicadores e dados** (`/administrador/indicadores`) |
| **API em produção** | <https://clinica-senai-api.onrender.com/api/health> (versão, commit e banco conectado) |
| Dados de entrada | [clinica-backend/data/sample](https://github.com/clinica-consulta/clinica-backend/tree/main/data/sample) |
| Regras de validação e cálculo dos indicadores | [clinica-backend/src/dados](https://github.com/clinica-consulta/clinica-backend/tree/main/src/dados) · [docs/dados.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md) |
| Análise em Python | [clinica-backend/analise](https://github.com/clinica-consulta/clinica-backend/tree/main/analise) · [relatório com gráficos](https://github.com/clinica-consulta/clinica-backend/blob/main/analise/resultados/relatorio.md) |
| **Pipeline (código)** | API: [`.github/workflows`](https://github.com/clinica-consulta/clinica-backend/tree/main/.github/workflows) · Site: [`.github/workflows`](https://github.com/clinica-consulta/clinica-frontend/tree/main/.github/workflows) · Documentação: [`.github/workflows`](https://github.com/clinica-consulta/clinica-documentacao/tree/main/.github/workflows) |
| Pipeline (execuções) | [Actions da API](https://github.com/clinica-consulta/clinica-backend/actions) · [Actions do site](https://github.com/clinica-consulta/clinica-frontend/actions) · [Actions da documentação](https://github.com/clinica-consulta/clinica-documentacao/actions) |
| Versões publicadas | [API v1.16.0](https://github.com/clinica-consulta/clinica-backend/releases/tag/v1.16.0) · [Site v1.12.1](https://github.com/clinica-consulta/clinica-frontend/releases/tag/v1.12.1) |
| Imagem Docker | [GHCR clinica-backend](https://github.com/clinica-consulta/clinica-backend/pkgs/container/clinica-backend) |
| Publicação na AWS | [clinica-frontend/docs/deploy-aws.md](https://github.com/clinica-consulta/clinica-frontend/blob/main/docs/deploy-aws.md) · [`deploy/aws/user-data.sh`](https://github.com/clinica-consulta/clinica-frontend/blob/main/deploy/aws/user-data.sh) |
| Operação, logs e recuperação | [docs/operacao.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md) |
| Decisões técnicas (ADR) | [docs/decisoes](https://github.com/clinica-consulta/clinica-backend/tree/main/docs/decisoes) |
| Planejamento (épico e issues) | [#95 — Projeto Integrador II](https://github.com/clinica-consulta/clinica-backend/issues/95) e issues #96 a #102 · [quadro do projeto](https://github.com/orgs/clinica-consulta/projects/3) |

## 1. Problema e valor

Faltas sem aviso deixam o médico parado, tiram a vaga de outro paciente e, nas consultas particulares, representam receita perdida.
A **administração da clínica** precisa saber quanto se falta, onde, por quê e quanto isso custa; a **recepção** precisa saber para quem
ligar antes da consulta; a **equipe técnica** precisa confiar nos dados e saber se o serviço está no ar.

O escopo, os critérios de aceite e o backlog estão no PDF (§2 e §3.6) e no [épico #95](https://github.com/clinica-consulta/clinica-backend/issues/95).

## 2. Dados: origem, qualidade e tratamento

- **Duas fontes** em formatos diferentes: o sistema legado (CSV com vírgula e datas `AAAA-MM-DD`) e a planilha da recepção
  (separador `;`, datas `DD/MM/AAAA`, valores `R$ 260,00`), em [`data/sample`](https://github.com/clinica-consulta/clinica-backend/tree/main/data/sample).
  São dados **sintéticos e anonimizados**, gerados com semente fixa, por se tratar de dados de saúde (LGPD).
- **Ingestão** pelo painel ou por `npm run dados:importar`: 15 regras de validação, padronização de datas, valores e nomes, e
  **rejeição com linha e motivo** do que é ambíguo, sem correções por suposição. Reimportar o mesmo arquivo é recusado.
- **Resultado:** 2.855 linhas lidas, 2.779 aceitas e 76 rejeitadas (2,7%), com cada lote auditável no painel.
- **Armazenamento** no MongoDB Atlas, com coleções de histórico, lotes de importação e telemetria.

Detalhes em [docs/dados.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md) e no PDF (§3).

## 3. Indicadores

Calculados pela API (`GET /api/indicadores`), exibidos no painel **Indicadores e dados** com filtros de período, especialidade e fonte:

| Indicador | Fórmula | Resultado |
|---|---|---|
| Taxa de absenteísmo | faltas ÷ (realizadas + faltas) | **13,0%** (meta: até 15%) |
| Taxa de cancelamento | canceladas ÷ total | **7,7%** |
| Antecedência média | média(data da consulta − data do agendamento) | **9,2 dias** |
| Efeito da confirmação | faltas sem confirmar − faltas confirmando | **17,2 p.p.** |
| Receita perdida com faltas | soma das consultas particulares com falta | **R$ 27.660** |

**Alerta automático:** Psiquiatria com 21,1% de faltas, acima do limite de 20%.
Com o filtro "Todas" as fontes, o painel soma também as consultas cadastradas na própria plataforma, por isso os valores mudam levemente.

## 4. Ciência de dados

- Quanto maior a antecedência, maior a falta: **7,4%** com até 2 dias e **24%** com 15 dias ou mais.
- Quem confirma a presença falta **6,6%**; quem não confirma, **23,8%**. As duas diferenças são estatisticamente significativas (qui-quadrado, p < 0,001).
- **Modelo de risco** (regressão logística) com **AUC 0,725**, proposto para ordenar as ligações da recepção, nunca para negar atendimento.
- **Conferência cruzada:** o Python recalcula os indicadores e o pipeline falha se não baterem com a API.
- Limitações assumidas: dados sintéticos e associação não é causalidade.

Gráficos e números em [analise/resultados/relatorio.md](https://github.com/clinica-consulta/clinica-backend/blob/main/analise/resultados/relatorio.md) e no PDF (§6).

## 5. Computação em nuvem

| Camada | Onde roda |
|---|---|
| **Site** | **AWS EC2** (AWS Academy, us-east-1, t3.small, Amazon Linux 2023) em container Docker, com **Elastic IP** `13.216.203.5` e grupo de segurança com HTTP público e SSH apenas pelo EC2 Instance Connect |
| API | Render, configurado por [`render.yaml`](https://github.com/clinica-consulta/clinica-backend/blob/main/render.yaml) (infraestrutura como código) |
| Banco | MongoDB Atlas |
| Imagens | GitHub Container Registry |

O script de inicialização da EC2 ([`user-data.sh`](https://github.com/clinica-consulta/clinica-frontend/blob/main/deploy/aws/user-data.sh))
instala o Docker, monta o site a partir do GitHub e confere a `main` a cada 5 minutos: **o merge chega sozinho à AWS**.
Nenhum segredo fica no código; as variáveis ficam no painel do provedor.

## 6. DevOps e qualidade

A cada push e pull request o pipeline da API executa:

| Etapa | O que garante |
|---|---|
| Lint e dependências | ESLint e `npm audit` sem vulnerabilidades altas |
| Detecção de segredos | gitleaks em todo o histórico |
| Testes e cobertura | **103 testes**, cobertura de linhas de 92% |
| Qualidade dos dados e análise | esquema dos CSV, limite de rejeição de 10% e conferência Python × API |
| Imagem Docker e smoke test | a imagem sobe e o `/api/health` responde com versão e commit |
| Publicação e implantação | imagem no GHCR (`:1.16.0`, `:sha`, `:latest`) e confirmação do commit no ar |
| CodeQL | análise de segurança do código |

- **Git Flow:** `feature/` → `develop` → `release/` → `main` + tag, com commits assinados.
- **Versão identificável** em quatro lugares: `package.json`, tag `v1.16.0`, imagem `:1.16.0` e `/api/health`.
- **Caso real:** o smoke test da imagem encontrou um erro no setup que impediria a API de subir num banco novo, corrigido antes da produção;
  o CodeQL apontou um filtro que aceitava valores não textuais, também corrigido.
- O site e a documentação têm pipelines próprios (lint, tipos, build, imagem e conferência do PDF).

## 7. Observabilidade e recuperação

- **Logs estruturados** em JSON com `requestId`, que também volta na resposta de erro.
- **Health check** público com versão, commit e estado do banco; **métricas** em `/api/metricas` (requisições, erros, latência p50/p95/p99).
- **Monitoramento** a cada 3 horas que abre uma issue "Incidente" se a produção cair e a fecha quando volta.
- **Recuperação:** rollback no Render, `git revert` pelo pipeline, imagem anterior do GHCR ou `REF=<versão anterior>` na EC2.

Procedimentos em [docs/operacao.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md).

## 8. Automação industrial (opcional)

Sensores simulados da clínica (geladeira de vacinas, temperatura, umidade e ocupação) enviam leituras para `POST /api/telemetria`
com token de dispositivo. Uma leitura fora da faixa (vacinas fora de 2–8 °C) gera aviso para a equipe, e o painel mostra a
conformidade de cada sensor. Nenhum comando é enviado a equipamentos. Simulador em
[`scripts/simulador-sensores.js`](https://github.com/clinica-consulta/clinica-backend/blob/main/scripts/simulador-sensores.js).

## 9. Critérios de aceite

Todos os critérios definidos no planejamento foram atendidos: importação válida gravada no banco, rejeição com motivo, filtros com
indicadores no painel, execução pelo README com URL pública e health check, pipeline gerando versão identificável, log e recuperação
documentados, conferência independente dos indicadores e alerta da geladeira. A comparação planejado × obtido, com evidências,
está no PDF (§8), seguida da retrospectiva e dos próximos passos (§12).

## Perguntas frequentes

| Pergunta | Resposta |
|---|---|
| Por que dados sintéticos? | Dados de saúde são sensíveis (LGPD); a semente fixa deixa tudo reproduzível. |
| Como se garante que o indicador está certo? | Testes com valores calculados à mão e conferência independente em Python no pipeline. |
| E se o mesmo arquivo for importado duas vezes? | É recusado pelo hash do arquivo; identificador repetido é rejeitado como `DUPLICADO_NO_BANCO`. |
| Como saber qual versão está no ar? | `/api/health` mostra versão e commit; o pipeline confere que é o commit do merge. |
| Como voltar uma versão? | Rollback no Render, `git revert` ou imagem anterior; na EC2, `REF=<versão anterior>`. |
| Onde estão as senhas? | Apenas nos painéis dos provedores; o gitleaks verifica o histórico a cada push. |
| Por que o site na AWS está em HTTP? | Sem domínio próprio não há certificado para o IP da EC2; a API e o login trafegam em HTTPS. |
| O modelo pode discriminar pacientes? | Ele só ordena as ligações da recepção; não bloqueia nem cobra ninguém. |
