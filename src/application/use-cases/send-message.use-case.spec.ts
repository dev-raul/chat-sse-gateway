import { firstValueFrom, take, toArray } from 'rxjs';
import { SendMessageUseCase } from './send-message.use-case.js';
import { InMemoryMessageRepository } from '../../infrastructure/persistence/in-memory-message.repository.js';
import { RxjsChatStreamAdapter } from '../../infrastructure/streaming/rxjs-chat-stream.adapter.js';
import { ReplyGeneratorPort } from '../ports/reply-generator.port.js';

class FakeReplyGenerator extends ReplyGeneratorPort {
  async *generate() {
    yield 'olá';
    yield ' mundo';
  }
}

describe('SendMessageUseCase', () => {
  it('publica a mensagem do usuário, os deltas e a resposta final do assistente', async () => {
    const repo = new InMemoryMessageRepository();
    const stream = new RxjsChatStreamAdapter();
    const useCase = new SendMessageUseCase(
      repo,
      stream,
      new FakeReplyGenerator(),
    );

    const events = firstValueFrom(
      stream.subscribe('c1').pipe(take(4), toArray()),
    );
    await useCase.execute({
      conversationId: 'c1',
      author: 'raul',
      content: '  oi  ',
    });

    const received = await events;
    expect(received.map((e) => e.type)).toEqual([
      'message.created',
      'assistant.delta',
      'assistant.delta',
      'assistant.done',
    ]);
    const done = received[3];
    expect(done.type === 'assistant.done' && done.message.content).toBe(
      'olá mundo',
    );

    const stored = await repo.findByConversation('c1');
    expect(stored.map((m) => [m.role, m.content])).toEqual([
      ['user', 'oi'],
      ['assistant', 'olá mundo'],
    ]);
  });

  it('não entrega eventos de outra conversa', async () => {
    const stream = new RxjsChatStreamAdapter();
    const seen: string[] = [];
    stream.subscribe('a').subscribe((e) => seen.push(e.conversationId));
    stream.publish({
      type: 'assistant.delta',
      conversationId: 'b',
      messageId: 'x',
      delta: 'y',
    });
    stream.publish({
      type: 'assistant.delta',
      conversationId: 'a',
      messageId: 'x',
      delta: 'y',
    });
    expect(seen).toEqual(['a']);
  });
});
