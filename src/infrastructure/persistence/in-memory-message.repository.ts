import { Injectable } from '@nestjs/common';
import { Message } from '../../domain/entities/message.entity.js';
import { MessageRepository } from '../../domain/repositories/message.repository.js';

@Injectable()
export class InMemoryMessageRepository extends MessageRepository {
  private readonly store = new Map<string, Message[]>();

  async save(message: Message): Promise<void> {
    const list = this.store.get(message.conversationId) ?? [];
    list.push(message);
    this.store.set(message.conversationId, list);
  }

  async findByConversation(conversationId: string): Promise<Message[]> {
    return [...(this.store.get(conversationId) ?? [])];
  }
}
