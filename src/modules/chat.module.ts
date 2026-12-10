import { Module } from '@nestjs/common';
import { MessageRepository } from '../domain/repositories/message.repository.js';
import { ChatStreamPort } from '../application/ports/chat-stream.port.js';
import { ReplyGeneratorPort } from '../application/ports/reply-generator.port.js';
import { SendMessageUseCase } from '../application/use-cases/send-message.use-case.js';
import { ListMessagesUseCase } from '../application/use-cases/list-messages.use-case.js';
import { StreamConversationUseCase } from '../application/use-cases/stream-conversation.use-case.js';
import { InMemoryMessageRepository } from '../infrastructure/persistence/in-memory-message.repository.js';
import { RxjsChatStreamAdapter } from '../infrastructure/streaming/rxjs-chat-stream.adapter.js';
import { EchoReplyGeneratorAdapter } from '../infrastructure/reply/echo-reply-generator.adapter.js';
import { ChatController } from '../presentation/http/chat.controller.js';

/**
 * Composition root do chat: liga cada porta (classe abstrata) ao seu adapter.
 */
@Module({
  controllers: [ChatController],
  providers: [
    { provide: MessageRepository, useClass: InMemoryMessageRepository },
    { provide: ChatStreamPort, useClass: RxjsChatStreamAdapter },
    {
      provide: ReplyGeneratorPort,
      useFactory: () => new EchoReplyGeneratorAdapter(),
    },
    SendMessageUseCase,
    ListMessagesUseCase,
    StreamConversationUseCase,
  ],
})
export class ChatModule {}
