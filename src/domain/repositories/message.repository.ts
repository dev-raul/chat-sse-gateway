import { Message } from '../entities/message.entity.js';

/**
 * Porta de persistência. Classe abstrata para servir de token de injeção no Nest
 * sem acoplar o domínio ao framework.
 */
export abstract class MessageRepository {
  abstract save(message: Message): Promise<void>;
  abstract findByConversation(conversationId: string): Promise<Message[]>;
}
