import {
  AIMessage,
  AIResponse,
  OpenRouterService,
} from "./openrouter.service";

export interface NemotronOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
}

export class NemotronService {
  private readonly openRouter: OpenRouterService;
  private readonly model: string;

  constructor(openRouter?: OpenRouterService) {
    this.openRouter = openRouter ?? new OpenRouterService();

    this.model =
      process.env.NEMOTRON_MODEL ??
      "nvidia/llama-3.1-nemotron-ultra-253b-v1";
  }

  async generate(
    messages: AIMessage[],
    options: NemotronOptions = {},
  ): Promise<AIResponse> {
    return this.openRouter.chat({
      model: this.model,
      messages,
      temperature: options.temperature ?? 0.15,
      maxTokens: options.maxTokens ?? 16384,
      topP: options.topP ?? 0.95,
    });
  }

  async generateJson<T>(
    messages: AIMessage[],
    options: NemotronOptions = {},
  ): Promise<T> {
    return this.openRouter.generateJson<T>(
      this.model,
      messages,
      {
        temperature: options.temperature ?? 0.1,
        maxTokens: options.maxTokens ?? 16384,
        topP: options.topP ?? 0.95,
      },
    );
  }

  getModel(): string {
    return this.model;
  }
}
