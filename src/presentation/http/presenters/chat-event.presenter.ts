import { MessageEvent } from '@nestjs/common';
import { ChatEvent } from '../../../domain/entities/chat-event.js';

/** Converte um evento de domínio no formato que o @Sse() do Nest serializa. */
export function toMessageEvent(event: ChatEvent): MessageEvent {
  const { type, ...data } = event;
  return { type, data };
}
