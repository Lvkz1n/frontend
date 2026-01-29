# Roadmap de Sprints (MVP Perfex + Trello)

Data: 2026-01-29

Objetivo: entregar um MVP simples que lembre Perfex (CRM com leads/clientes) + Trello (board visual), evitando complexidade inicial e mantendo base expansivel.

## S0 — Alinhamento de contrato (1-2 dias)
Meta: garantir que o front funcione 100% com o back atual.
- Padronizar status de Lead (escolher NEGOTIATION ou QUALIFIED e alinhar front/back)
- Ajustar/update de Lead (PUT `/leads/:id` ou adaptar front para PATCH `/leads/:id/status`)
- Criar GET `/clients/:id` e GET `/leads/:id` OU remover uso no front
- Alinhar payload de Client (remover `company`/`address` do front ou adicionar ao back)
- Padronizar erros do back para `{ message }`
- Garantir `name` no login (ou front chamar `/me` apos login)

## S1 — MVP CRM Basico (Perfex-like minimo) (3-5 dias)
Meta: operacoes confiaveis de clientes/leads/notas.
- Clientes: CRUD funcional (com lista, busca, edicao, exclusao)
- Leads: pipeline simples (colunas fixas + mover status)
- Notas: criar/listar/excluir com vinculo a lead/cliente
- Dashboard: consumir `/dashboard` ou alinhar metricas locais

Entrega esperada:
- Usuario cria conta, faz login, cria clientes, cria leads, move status e adiciona notas.

## S2 — MVP Board de Tarefas (Trello-like minimo) (4-6 dias)
Meta: tarefas em formato board basico, sem drag & drop.
- Back: validar rotas de tasks (create/list/markDone) e expor filtros por lead
- Front: tela de tarefas com colunas PENDING/DONE
- Criar tarefa vinculada a Lead (titulo, tipo, descricao, dueDate)
- Visual simples tipo cards (sem ordenacao customizada)

Entrega esperada:
- Usuario cria tarefas ligadas a leads e marca como concluido.

## S3 — Integração CRM + Board (2-3 dias)
Meta: aproximar experiencia Perfex + Trello sem inflar escopo.
- Exibir tarefas dentro do card/visualizacao do lead
- Atalhos: criar tarefa direto do lead
- Indicar proxima tarefa (dueDate mais proxima) no card de lead

Entrega esperada:
- Leads passam a funcionar como "cards" de trabalho com tarefas associadas.

## S4 — Qualidade e escala inicial (2-4 dias)
Meta: preparar o MVP para uso real.
- Paginacao real no front para clients/leads/notes
- Filtros simples por cliente, status, data
- Ajustes de UX e mensagens de erro
- Seed de usuario/empresa inicial (opcional)

## Fora do MVP (futuro)
- Drag & drop no board
- Etapas de funil configuraveis
- Permissoes granulares (times, squads)
- Automacoes (lembretes, follow-ups)
- Anexos e comentarios em tarefas
- Relatorios avancados

## Definicao de pronto (MVP)
- Registro e login funcionais
- CRUD de clientes
- Pipeline de leads com mudanca de status
- Notas vinculadas a lead/cliente
- Tarefas basicas vinculadas a lead (board simples)
- Dashboard com metricas basicas

