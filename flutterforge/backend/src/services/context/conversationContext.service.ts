export interface ConversationMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  timestamp?: string;
}

export class ConversationContextService {
  private readonly maxMessages: number;
  private readonly maxCharacters: number;

  constructor(
    maxMessages = 30,
    maxCharacters = 120_000,
  ) {
    this.maxMessages = maxMessages;
    this.maxCharacters = maxCharacters;
  }

  compact(
    messages: ConversationMessage[],
  ): ConversationMessage[] {
    const recent = messages.slice(
      -this.maxMessages,
    );

    let characters = 0;
    const result: ConversationMessage[] = [];

    for (let i = recent.length - 1; i >= 0; i--) {
      const message = recent[i];

      if (
        characters + message.content.length >
        this.maxCharacters
      ) {
        break;
      }

      result.unshift(message);
      characters += message.content.length;
    }

    return result;
  }

  buildPrompt(
    messages: ConversationMessage[],
  ): string {
    return this.compact(messages)
      .map(
        (message) =>
          `${message.role.toUpperCase()}:\n${message.content}`,
      )
      .join("\n\n");
  }
}
