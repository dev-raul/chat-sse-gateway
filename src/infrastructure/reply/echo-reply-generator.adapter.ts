import { Injectable } from '@nestjs/common';
import { setTimeout as sleep } from 'node:timers/promises';
import { Message } from '../../domain/entities/message.entity.js';
import { ReplyGeneratorPort } from '../../application/ports/reply-generator.port.js';

/**
 * Gerador fake que devolve a última mensagem em pedaços, simulando o
 * streaming de tokens de um LLM. Troque por um adapter real sem mexer no use case.
 */
@Injectable()
export class EchoReplyGeneratorAdapter extends ReplyGeneratorPort {
  constructor(
    private readonly delayMs = Number(process.env.REPLY_TOKEN_DELAY_MS ?? 60),
  ) {
    super();
  }

  async *generate(history: Message[]): AsyncIterable<string> {
    const last = [...history].reverse().find((m) => m.role === 'user');
    const text = `Você disse: "${last?.content ?? ''}". Esta resposta chegou via SSE, token a token.`;
    for (const token of text.split(/(\s+)/).filter(Boolean)) {
      if (this.delayMs > 0) await sleep(this.delayMs);
      yield token;
    }
  }
}
