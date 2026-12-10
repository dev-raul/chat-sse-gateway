import { randomUUID } from 'node:crypto';

export type MessageRole = 'user' | 'assistant';

export interface MessageProps {
  id: string;
  conversationId: string;
  role: MessageRole;
  author: string;
  content: string;
  createdAt: Date;
}

/**
 * Entidade de domínio. Não conhece Nest, HTTP nem SSE.
 */
export class Message {
  private constructor(private readonly props: MessageProps) {}

  static create(input: Omit<MessageProps, 'id' | 'createdAt'>): Message {
    const content = input.content.trim();
    if (!content) {
      throw new Error('Message content cannot be empty');
    }
    return new Message({
      ...input,
      content,
      id: randomUUID(),
      createdAt: new Date(),
    });
  }

  static restore(props: MessageProps): Message {
    return new Message(props);
  }

  get id(): string {
    return this.props.id;
  }
  get conversationId(): string {
    return this.props.conversationId;
  }
  get role(): MessageRole {
    return this.props.role;
  }
  get author(): string {
    return this.props.author;
  }
  get content(): string {
    return this.props.content;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }

  toJSON(): MessageProps {
    return { ...this.props };
  }
}
