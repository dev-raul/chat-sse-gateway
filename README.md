# chat-sse-gateway

Gateway de chat em NestJS, organizado em Clean Architecture, que entrega as
mensagens e a resposta do assistente aos clientes por **Server-Sent Events (SSE)**.
É o backend do [chat-sse-demo-app](https://github.com/dev-raul/chat-sse-demo-app).

## Como rodar

```bash
npm install
npm run start:dev
```

Sobe em `http://localhost:3000` (mude com `PORT`). O `.npmrc` liga
`legacy-peer-deps`, porque o npm 10 quebra ao resolver os peers do Vitest 4.

## Endpoints

| método | rota | o que faz |
|---|---|---|
| `GET` | `/health` | health check |
| `GET` | `/conversations/:id/stream` | canal SSE da conversa |
| `POST` | `/conversations/:id/messages` | envia mensagem (`{ "content": "...", "author": "..." }`), responde `202` |
| `GET` | `/conversations/:id/messages` | histórico da conversa |

### Eventos do SSE

| `event:` | `data:` |
|---|---|
| `message.created` | `{ conversationId, message }` — mensagem do usuário gravada |
| `assistant.delta` | `{ conversationId, messageId, delta }` — pedaço da resposta |
| `assistant.done` | `{ conversationId, message }` — resposta completa |
| `assistant.error` | `{ conversationId, messageId, error }` |
| `heartbeat` | `{ ts }` — a cada `SSE_HEARTBEAT_MS` (15s) |

Teste rápido em dois terminais:

```bash
curl -N http://localhost:3000/conversations/demo/stream
```

```bash
curl -X POST http://localhost:3000/conversations/demo/messages -H 'Content-Type: application/json' -d '{"content":"oi"}'
```

## Arquitetura

```
src/
├── domain/            entidades e contratos de repositório (sem Nest, sem HTTP)
│   ├── entities/      Message, ChatEvent
│   └── repositories/  MessageRepository (porta)
├── application/       regras da aplicação
│   ├── ports/         ChatStreamPort (pub/sub), ReplyGeneratorPort (quem responde)
│   └── use-cases/     SendMessage, ListMessages, StreamConversation
├── infrastructure/    adapters concretos das portas
│   ├── persistence/   InMemoryMessageRepository
│   ├── streaming/     RxjsChatStreamAdapter
│   └── reply/         EchoReplyGeneratorAdapter (resposta fake, token a token)
├── presentation/http/ controllers, DTOs e o presenter que vira evento SSE
└── modules/           composition root: liga cada porta ao seu adapter
```

A dependência aponta sempre para dentro: `presentation → application → domain`,
e `infrastructure` implementa as portas. As portas são classes abstratas, que o
Nest aceita como token de injeção sem precisar de `@Inject('TOKEN')`.

**Limites conhecidos desta versão de demo:**

- O stream e o histórico ficam em memória. Com mais de uma réplica, o cliente
  conectado numa não recebe eventos gerados na outra. Para escalar, troque o
  `RxjsChatStreamAdapter` por um adapter de Redis Pub/Sub.
- Quem conecta depois que um evento saiu não o recebe (não há replay por
  `Last-Event-ID`). O cliente deve buscar o histórico pelo `GET /messages` ao
  conectar.
- O `EchoReplyGeneratorAdapter` só ecoa a mensagem. Para um LLM de verdade,
  implemente `ReplyGeneratorPort` e troque no `chat.module.ts`.

## Testes

```bash
npm test          # unitários
npm run test:e2e  # sobe o app e lê o SSE de verdade
```
