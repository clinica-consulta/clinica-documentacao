# Roteiro de apresentação — Projeto Integrador II

Apresentação de ~20 minutos que percorre o fluxo exigido pelo guia (fonte de dados → ingestão → tratamento e armazenamento →
indicadores → API/aplicação → nuvem → logs e feedback) e termina comparando o resultado com os critérios de aceite.
Cada integrante deve conseguir explicar qualquer parte: o professor avisa que pode perguntar individualmente sobre dados, nuvem,
pipeline e decisões.

## Onde está cada coisa

| O que mostrar | Onde |
|---|---|
| **PDF obrigatório** | `docs/plano-projeto-integrador-ii.pdf` neste repositório **e** no repositório da API ([clinica-backend/docs](https://github.com/clinica-consulta/clinica-backend/tree/main/docs)) |
| Fonte editável do PDF | `docs/plano-projeto-integrador-ii.md` · gerar de novo: `cd docs && npm install && npm run pdf` |
| Resumo para o avaliador (tabela "onde ver") | topo do [README da API](https://github.com/clinica-consulta/clinica-backend#readme) |
| Dados de entrada | [clinica-backend/data/sample](https://github.com/clinica-consulta/clinica-backend/tree/main/data/sample) |
| Regras de validação e indicadores | [clinica-backend/src/dados](https://github.com/clinica-consulta/clinica-backend/tree/main/src/dados) · [docs/dados.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/dados.md) |
| Análise em Python e gráficos | [clinica-backend/analise](https://github.com/clinica-consulta/clinica-backend/tree/main/analise) · [relatório](https://github.com/clinica-consulta/clinica-backend/blob/main/analise/resultados/relatorio.md) |
| Painel | site → entrar como administrador → menu **Indicadores e dados** (`/administrador/indicadores`) |
| Pipeline | [Actions da API](https://github.com/clinica-consulta/clinica-backend/actions) · [Actions do site](https://github.com/clinica-consulta/clinica-frontend/actions) |
| Imagem Docker | [GHCR](https://github.com/clinica-consulta/clinica-backend/pkgs/container/clinica-backend) |
| **Site na AWS (EC2)** | <http://13.216.203.5> · console: AWS Academy → Learner Lab → *AWS* → EC2 → instância `gestao-consultas-site` |
| Como o site foi para a AWS | [clinica-frontend/docs/deploy-aws.md](https://github.com/clinica-consulta/clinica-frontend/blob/main/docs/deploy-aws.md) · [`deploy/aws/user-data.sh`](https://github.com/clinica-consulta/clinica-frontend/blob/main/deploy/aws/user-data.sh) |
| Versão no ar | <https://clinica-senai-api.onrender.com/api/health> |
| Operação, logs e recuperação | [docs/operacao.md](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/operacao.md) |
| Decisões (ADR) | [docs/decisoes](https://github.com/clinica-consulta/clinica-backend/tree/main/docs/decisoes) |

## Antes do dia (uma vez)

1. **Fazer o merge dos PRs** do Projeto Integrador II na `develop` (API, site e documentação), depois a release pelo Git Flow:
   `release/1.16.0` na API (`npm version 1.16.0 --no-git-tag-version`) e `release/1.12.0` no site → PR para a `main` → merge →
   tag `v1.16.0` / `v1.12.0` → merge de volta na `develop`. A tag dispara o workflow **Release** (imagem `:1.16.0` + release no GitHub).
2. Conferir no Render que a variável `DISPOSITIVO_TOKEN` existe (o `render.yaml` gera; se o serviço não é Blueprint, crie à mão em *Environment*)
   e, se quiser o health check novo no painel, *Settings → Health Check Path* = `/api/health`.
3. **Importar os dados na produção**: entrar como administrador → **Indicadores e dados** → importar os dois CSV de `data/sample/`
   (ou `MONGODB_URI=<atlas> npm run dados:importar` na pasta da API).
4. (Recomendado) **Proteger a `main`**: *Settings → Branches → Add rule* → `main` → *Require status checks to pass* → marcar os jobs do CI/CD.
5. Deixar o simulador de sensores enviando para a produção durante a apresentação (bônus). O `DISPOSITIVO_TOKEN` já está no Render (*Environment*, botão do olho para ver):
   `API_URL=https://clinica-senai-api.onrender.com DISPOSITIVO_TOKEN=<valor do Render> npm run sensores:simular`.

## No dia, 10 minutos antes

- **AWS Academy → Learner Lab → *Start Lab*** e esperar a bolinha verde: a EC2 só fica ligada durante a sessão (4 h). O site volta sozinho em 1 a 2 minutos em <http://13.216.203.5>.
- Abrir <https://clinica-senai-api.onrender.com/api/health> (acorda o Render, que dorme no plano grátis) e o site na AWS.
- Abas abertas: PDF · README da API · painel Indicadores e dados · Actions · `/api/health` · relatório Python.
- **Plano B sem internet:** na pasta da API, `docker compose up -d --build` e `docker compose --profile dados run --rm importador`;
  tudo funciona em `http://localhost:3000` (site com `VITE_API_URL=http://localhost:3000/api`).

## Roteiro (≈ 20 min)

### 1. Problema e valor — 2 min · PDF §2

> "A clínica perde dinheiro e horário de médico com faltas. O histórico estava em dois lugares: o sistema antigo e uma planilha da recepção.
> Nosso usuário é a administração da clínica, que precisa saber **quanto se falta, onde, por quê e quanto isso custa**, e a recepção,
> que precisa saber **para quem ligar**."

Mostrar a tabela de usuários × perguntas × decisões e o fluxo da §1.

### 2. Dados: origem, qualidade e tratamento — 3 min

1. Abrir `data/sample/historico-planilha-recepcao.csv` no GitHub: separador `;`, datas `DD/MM/AAAA`, `R$ 260,00`.
2. Explicar: **sintético e anonimizado** (LGPD), gerado com semente fixa → reproduzível.
3. No painel, **importar** um CSV (ou mostrar o lote já importado) → abrir o lote → **rejeições com linha e motivo**
   (ex.: `DATA_INVALIDA` para 30/02, `DUPLICADO_NO_ARQUIVO`).
4. Frase-chave: *"O que é ambíguo nós rejeitamos com motivo; não corrigimos no chute. A taxa de rejeição foi 2,7% e o pipeline
   bloqueia se passar de 10%."*

### 3. Indicadores — 3 min · painel Indicadores e dados

- Mostrar os 5 cartões com **fórmula e interpretação**. Filtrar por **Cardiologia** e por um mês → os números mudam.
- Alerta: **Psiquiatria 21,1%** acima do limite de 20%.
- *"Absenteísmo = faltas ÷ (realizadas + faltas). Cancelamento não entra porque libera a vaga."*

### 4. Ciência de dados — 2 min · relatório Python / PDF §6.2

- Gráfico de antecedência: **7,4% → 24%** de faltas; gráfico de confirmação: **6,6% × 23,8%**. Qui-quadrado com p < 0,001.
- Regressão logística: **AUC 0,725**. Uso ético: priorizar ligações, nunca negar atendimento.
- **Conferência cruzada:** o Python recalcula o absenteísmo e precisa bater com a API, senão o pipeline falha.
- Limitações: dados sintéticos; associação não é causa.

### 5. Nuvem — 2 min

- `/api/health`: `versao`, `commit`, `ambiente: render`, banco conectado.
- **Site na AWS:** abrir o console da AWS Academy → EC2 → instância `gestao-consultas-site` (t3.small, Amazon Linux 2023), o **Elastic IP** `13.216.203.5` e o **grupo de segurança** (só HTTP público; SSH apenas pelo EC2 Instance Connect).
- Mostrar o *User data* (`deploy/aws/user-data.sh`): instala Docker, monta a imagem a partir do GitHub e confere a `main` a cada 5 minutos → **o merge chega sozinho à AWS**. Rollback: `REF=v1.12.0` em `/etc/site.env`.
- API no Render com `render.yaml` (infraestrutura como código), banco no MongoDB Atlas, variáveis só no painel (nenhum segredo no código).

### 6. DevOps ao vivo: uma alteração passando pelo fluxo — 4 min

1. Criar `feature/demo-apresentacao`, mudar um texto (por exemplo a interpretação de um indicador em `src/dados/indicadores.js`), commit e push.
2. Abrir o PR para a `develop` → mostrar os jobs rodando: lint, segredos, testes, dados, imagem.
3. Enquanto roda, mostrar uma execução **já concluída** na `main`: resumo com testes, cobertura, relatório de dados e o job
   **Implantação no Render** com o JSON do health check provando o commit no ar.
4. Mostrar a release `v1.16.0` e a imagem `:1.16.0` no GHCR: **versão identificável** em 4 lugares (package.json, tag, imagem, health).
5. Contar o caso real: *"o smoke test da imagem achou um bug no setup que impedia a API de subir num banco novo"*.

### 7. Falha, diagnóstico e recuperação — 2 min · docs/operacao.md

1. Importar um arquivo com cabeçalho errado (`nome,cpf`) → erro 400 claro → lote **Falhou** com o motivo.
2. Mostrar o log (Render → Logs ou `docker compose logs api`) com o mesmo `requestId` da resposta.
3. `/api/metricas` como administrador: requisições 4xx, latência p95, últimos erros.
4. Recuperação: **Rollback** no Render, `git revert` + pipeline, ou rodar a imagem anterior do GHCR. Monitoramento abre issue "Incidente".

### 8. Bônus: sensores da clínica — 2 min

- Simulador enviando; painel **Sensores da clínica** com conformidade.
- Quando a "porta da geladeira abre", a temperatura passa de 8 °C → **aviso para a equipe** no sino de notificações.
- Segurança: token do dispositivo, dados sintéticos, nenhum comando enviado a equipamento.

### 9. Fechamento — 1 min · PDF §8

Tabela **critérios de aceite planejado × obtido** (todos atendidos) e próximos passos (risco de falta na agenda, lembrete automático, MQTT).

## Perguntas prováveis

| Pergunta | Resposta curta |
|---|---|
| Por que dados sintéticos? | Dados de saúde são sensíveis (LGPD); o guia recomenda sintético. Semente fixa deixa tudo reproduzível. |
| Como garantem que o indicador está certo? | Testes unitários com valores calculados à mão e conferência independente em Python no pipeline. |
| O que acontece se importar o mesmo arquivo duas vezes? | 409: o hash do arquivo já existe. Identificador repetido vem como `DUPLICADO_NO_BANCO`. |
| Como sabem qual versão está no ar? | `/api/health` mostra versão e commit; o pipeline confere que é o commit do merge. |
| Como voltam uma versão? | Rollback no Render em ~1 min; ou `git revert`; ou a imagem anterior do GHCR. |
| Onde estão as senhas? | Só no painel do Render. O gitleaks verifica o histórico a cada push. |
| Por que MongoDB e não SQL? | A plataforma já usava o Atlas; o volume é pequeno; uma conexão e um backup ([ADR 002](https://github.com/clinica-consulta/clinica-backend/blob/main/docs/decisoes/002-armazenamento-mongodb.md)). |
| O modelo pode discriminar paciente? | Ele só ordena quem a recepção liga primeiro; não bloqueia nem cobra ninguém. |
| Por que o site está em HTTP? | Sem domínio próprio não há certificado HTTPS no IP da EC2; a API e o login trafegam em HTTPS no Render. Com domínio, bastaria um certificado (ACM + Load Balancer ou Caddy na própria EC2). |
| Por que HTTP e não MQTT nos sensores? | O Render grátis dorme e perderia mensagens de um broker; o contrato é o mesmo, dá para pôr um gateway MQTT depois. |
