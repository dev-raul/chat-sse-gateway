import { Observable } from 'rxjs';
import { ChatEvent } from '../../domain/entities/chat-event.js';

/**
 * Porta de pub/sub dos eventos de uma conversa.
 * Hoje é em memória; trocar por Redis Pub/Sub permite várias réplicas do gateway.
 */
export abstract class ChatStreamPort {
  abstract publish(event: ChatEvent): void;
  abstract subscribe(conversationId: string): Observable<ChatEvent>;
}
