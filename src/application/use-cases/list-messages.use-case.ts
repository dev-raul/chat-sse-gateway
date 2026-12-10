import { Injectable } from '@nestjs/common';
import { Message } from '../../domain/entities/message.entity.js';
import { MessageRepository } from '../../domain/repositories/message.repository.js';

@Injectable()
export class ListMessagesUseCase {
  constructor(private readonly messages: MessageRepository) {}

  execute(conversationId: string): Promise<Message[]> {
    return this.messages.findByConversation(conversationId);
  }
}
