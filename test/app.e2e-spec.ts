import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Chat SSE (e2e)', () => {
  let app: INestApplication<App>;
  let baseUrl: string;

  beforeEach(async () => {
    process.env.REPLY_TOKEN_DELAY_MS = '0';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('rejeita mensagem vazia', () => {
    return request(app.getHttpServer())
      .post('/conversations/c1/messages')
      .send({ content: '' })
      .expect(400);
  });

  it('entrega a resposta do assistente pelo SSE', async () => {
    const controller = new AbortController();
    const res = await fetch(`${baseUrl}/conversations/c1/stream`, {
      signal: controller.signal,
    });
    expect(res.headers.get('content-type')).toContain('text/event-stream');

    await request(app.getHttpServer())
      .post('/conversations/c1/messages')
      .send({ content: 'teste', author: 'raul' })
      .expect(202);

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (!buffer.includes('event: assistant.done')) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value);
    }
    controller.abort();

    expect(buffer).toContain('event: message.created');
    expect(buffer).toContain('event: assistant.delta');
    expect(buffer).toContain('event: assistant.done');
    expect(buffer).toContain('teste');
  });
});
