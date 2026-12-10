import { Message } from '../../domain/entities/message.entity.js';

/**
 * Porta do "cérebro" que responde ao usuário, em pedaços (tokens).
 * Em produção seria um LLM ou um agente; aqui um gerador fake.
 */
export abstract class ReplyGeneratorPort {
  abstract generate(history: Message[]): AsyncIterable<string>;
}
