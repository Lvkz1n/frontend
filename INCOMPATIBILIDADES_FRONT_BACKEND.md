# Incompatibilidades Front x Back (MVP Perfex + Trello)

Data: 2026-01-29

## Escopo
Analise dos contratos entre o front em `/home/luizlvk/Documentos/GitHub/frontend-vini` e o back em `/home/luizlvk/Documentos/GitHub/backend.Vini`, com foco em inconsistencias que quebram fluxos e no alinhamento para um MVP tipo Perfex CRM + Trello.

## 1) Rotas/Endpoints com mismatch
- GET `/clients/:id` usado no front (`api.getClient`) nao existe no back.
- GET `/leads/:id` usado no front (`api.getLead`) nao existe no back.
- PUT `/leads/:id` usado no front (`api.updateLead`) nao existe no back. Back usa PATCH `/leads/:id/status` para status apenas.
- Filtro de status em `/leads?status=...` usado no front nao existe no back (back usa `search`, `page`, `limit`).
- `/dashboard` existe no back, mas o front nao consome (front calcula metricas via `getClients/getLeads/getNotes`).
- `/tasks` existe no back (create/list/markDone), mas nao existe consumo no front (sem UI nem services).

## 2) Campos e payloads inconsistentes
- Lead status:
  - Front: `NEW | CONTACTED | NEGOTIATION | WON | LOST`
  - Back: `NEW | CONTACTED | QUALIFIED | WON | LOST`
  - Resultado: status `NEGOTIATION` nao eh aceito no PATCH `/leads/:id/status` e nao existe no back.
- Lead `description`:
  - Front envia e exibe `description`.
  - Back nao persiste `description` no modelo `Lead`.
- Client `company` e `address`:
  - Front envia e exibe.
  - Back nao possui campos `company`/`address`.
  - No create, o back ignora. No update, o back passa `request.body` direto no Prisma, o que pode gerar erro por campo desconhecido.
- `updatedAt`:
  - Front espera `updatedAt` em `Client` e `Note`.
  - Back nao tem `updatedAt` em `Client` nem `Note`.
- Login retorna user incompleto:
  - Back retorna `{ id, email, role, companyId }`.
  - Front espera `name` (ex.: saudacao no dashboard e menu), entao `user.name` fica vazio.
- Register retorna user com `password`:
  - Back retorna objeto completo do Prisma (inclui `password`).
  - Front nao usa, mas eh um vazamento desnecessario.

## 3) Contrato de erros inconsistente
- Back retorna erro como `{ error: "..." }` em leads e `{ message: "..." }` em outras rotas.
- Front usa `error.message` do JSON; quando o back manda `error`, o front mostra "Request failed" generico.

## 4) Consequencias diretas no fluxo do front
- Editar lead nao funciona (PUT `/leads/:id` inexiste).
- Trocar status no pipeline nao funciona (front chama PUT, back exige PATCH `/leads/:id/status`).
- Filtro por status na lista de leads nao funciona (back ignora `status`).
- Tela de detalhes de client/lead (se vier a ser usada) nao vai funcionar sem GET by id.
- Campos `company`/`address` do cliente podem quebrar update (Prisma rejeita campo inexistente).
- Saudacao e dados do usuario ficam incompletos apos login (nome ausente).

## 5) MVP Perfex + Trello: gaps para validar o produto
Base atual:
- Back: users/companies/clients/leads/notes/tasks.
- Front: auth, clientes, leads (pipeline), notas, funcionarios.

Gaps para um MVP estilo Perfex + Trello:
- Trello-like: board/kanban de tarefas ou cards (drag-drop, swimlanes, ordenacao, labels, checklist, comentarios, anexos, due date).
- Perfex-like: contatos com detalhes, funil comercial com etapas configuraveis, historico de atividades, lembretes, tarefas por lead/cliente, timeline.
- Relacionamentos: tarefas vinculadas a lead/client no front (back ja tem tasks, mas nao ha UI).
- Logs/atividades: registro de mudancas (status, notas, tarefas) para auditoria e historico.
- Metricas: usar `/dashboard` ou unificar estrategia de metricas (hoje front calcula local, back ja agrega).
- Permissoes e perfis: ja existe ADMIN/USER, mas sem permissao granular (ex.: tarefas compartilhadas, times).

## 6) Prioridade sugerida (para destravar o MVP)
1) Alinhar status de Lead (escolher `NEGOTIATION` OU `QUALIFIED`) e refletir em front/back.
2) Implementar PUT/PATCH `/leads/:id` (editar lead) OU ajustar front para usar `/leads/:id/status`.
3) Implementar GET `/leads/:id` e GET `/clients/:id` (ou remover uso no front).
4) Alinhar payload de Client (adicionar `company`/`address` no back ou remover do front).
5) Padronizar erros `{ message }` em todas as rotas.
6) Garantir `name` no login response (ou front buscar `/me` logo apos login).
7) Integrar tarefas no front (lista por lead e lista geral), caso o MVP tenha o lado "Trello".

## 7) Observacoes finais
O front esta proximo de um MVP de CRM simples, mas o contrato com o back precisa ser alinhado para evitar que funcoes basicas (editar lead, mover status, atualizar cliente) quebrem. A base para misturar Perfex e Trello existe (leads + tasks), mas ainda falta a camada de board e o fluxo de tarefas no front.
