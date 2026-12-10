import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Message } from '../../domain/entities/message.entity.js';
import { MessageRepository } from '../../domain/repositories/message.repository.js';
import { ChatStreamPort } from '../ports/chat-stream.port.js';
import { ReplyGeneratorPort } from '../ports/reply-generator.port.js';

export interface SendMessageInput {
  conversationId: string;
  author: string;
  content: string;
}

/**
 * Grava a mensagem do usuário, publica no stream e dispara a resposta do
 * assistente em segundo plano. Quem chamou recebe a mensagem gravada na hora;
 * a resposta chega pelo SSE.
 */
@Injectable()
export class SendMessageUseCase {
  private readonly logger = new Logger(SendMessageUseCase.name);

  constructor(
    private readonly messages: MessageRepository,
    private readonly stream: ChatStreamPort,
    private readonly replyGenerator: ReplyGeneratorPort,
  ) {}

  async execute(input: SendMessageInput): Promise<Message> {
    const message = Message.create({ ...input, role: 'user' });
    await this.messages.save(message);
    this.stream.publish({
      type: 'message.created',
      conversationId: message.conversationId,
      message: message.toJSON(),
    });

    void this.reply(message.conversationId);
    return message;
  }

  private async reply(conversationId: string): Promise<void> {
    const messageId = randomUUID();
    let content = '';
    try {
      const history = await this.messages.findByConversation(conversationId);
      for await (const delta of this.replyGenerator.generate(history)) {
        content += delta;
        this.stream.publish({
          type: 'assistant.delta',
          conversationId,
          messageId,
          delta,
        });
      }
      const reply = Message.restore({
        id: messageId,
        conversationId,
        role: 'assistant',
        author: 'assistant',
        content,
        createdAt: new Date(),
      });
      await this.messages.save(reply);
      this.stream.publish({
        type: 'assistant.done',
        conversationId,
        message: reply.toJSON(),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Reply failed for ${conversationId}: ${reason}`);
      this.stream.publish({
        type: 'assistant.error',
        conversationId,
        messageId,
        error: reason,
      });
    }
  }
}
