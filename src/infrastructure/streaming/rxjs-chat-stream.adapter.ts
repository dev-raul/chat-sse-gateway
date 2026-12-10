import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Observable, Subject, filter } from 'rxjs';
import { ChatEvent } from '../../domain/entities/chat-event.js';
import { ChatStreamPort } from '../../application/ports/chat-stream.port.js';

/**
 * Barramento em memória: um único Subject, filtrado por conversa.
 * Só funciona com uma réplica do gateway.
 */
@Injectable()
export class RxjsChatStreamAdapter
  extends ChatStreamPort
  implements OnModuleDestroy
{
  private readonly events$ = new Subject<ChatEvent>();

  publish(event: ChatEvent): void {
    this.events$.next(event);
  }

  subscribe(conversationId: string): Observable<ChatEvent> {
    return this.events$.pipe(
      filter((event) => event.conversationId === conversationId),
    );
  }

  onModuleDestroy(): void {
    this.events$.complete();
  }
}
