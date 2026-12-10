import { Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { ChatEvent } from '../../domain/entities/chat-event.js';
import { ChatStreamPort } from '../ports/chat-stream.port.js';

@Injectable()
export class StreamConversationUseCase {
  constructor(private readonly stream: ChatStreamPort) {}

  execute(conversationId: string): Observable<ChatEvent> {
    return this.stream.subscribe(conversationId);
  }
}
