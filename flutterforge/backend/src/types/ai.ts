export type AiRole =
  | "system"
  | "user"
  | "assistant"
  | "tool";

export interface AiMessage {
  role: AiRole;
  content: string;
  name?: string;
  toolCallId?: string;
}

export interface AiUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AiResponse {
  content: string;
  model: string;
  finishReason?: string;
  usage?: AiUsage;
}
