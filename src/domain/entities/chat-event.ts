import { MessageProps } from './message.entity.js';

/**
 * Eventos que trafegam pelo stream de uma conversa.
 * O nome (`type`) vira o campo `event:` do SSE.
 */
export type ChatEvent =
  | { type: 'message.created'; conversationId: string; message: MessageProps }
  | {
      type: 'assistant.delta';
      conversationId: string;
      messageId: string;
      delta: string;
    }
  | { type: 'assistant.done'; conversationId: string; message: MessageProps }
  | {
      type: 'assistant.error';
      conversationId: string;
      messageId: string;
      error: string;
    };
