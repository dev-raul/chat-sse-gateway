import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { Observable, interval, map, merge } from 'rxjs';
import { SendMessageUseCase } from '../../application/use-cases/send-message.use-case.js';
import { ListMessagesUseCase } from '../../application/use-cases/list-messages.use-case.js';
import { StreamConversationUseCase } from '../../application/use-cases/stream-conversation.use-case.js';
import { SendMessageDto } from './dto/send-message.dto.js';
import { toMessageEvent } from './presenters/chat-event.presenter.js';

const HEARTBEAT_MS = Number(process.env.SSE_HEARTBEAT_MS ?? 15000);

@Controller('conversations/:conversationId')
export class ChatController {
  constructor(
    private readonly sendMessage: SendMessageUseCase,
    private readonly listMessages: ListMessagesUseCase,
    private readonly streamConversation: StreamConversationUseCase,
  ) {}

  @Post('messages')
  @HttpCode(202)
  async send(
    @Param('conversationId') conversationId: string,
    @Body() body: SendMessageDto,
  ) {
    const message = await this.sendMessage.execute({
      conversationId,
      author: body.author ?? 'anonymous',
      content: body.content,
    });
    return message.toJSON();
  }

  @Get('messages')
  async list(@Param('conversationId') conversationId: string) {
    const messages = await this.listMessages.execute(conversationId);
    return messages.map((m) => m.toJSON());
  }

  /**
   * Canal SSE da conversa. O heartbeat mantém a conexão viva atrás de
   * proxies/load balancers que derrubam conexões ociosas.
   */
  @Sse('stream')
  stream(
    @Param('conversationId') conversationId: string,
  ): Observable<MessageEvent> {
    const events$ = this.streamConversation
      .execute(conversationId)
      .pipe(map(toMessageEvent));
    const heartbeat$ = interval(HEARTBEAT_MS).pipe(
      map((): MessageEvent => ({
        type: 'heartbeat',
        data: { ts: Date.now() },
      })),
    );
    return merge(events$, heartbeat$);
  }
}
