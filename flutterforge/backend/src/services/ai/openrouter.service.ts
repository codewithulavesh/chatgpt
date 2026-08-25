import { randomUUID } from "node:crypto";
import { env } from "../../config/env";

export interface AIMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
}

export interface AIRequest {
  model: string;
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
  responseFormat?: {
    type: "text" | "json_object";
  };
  metadata?: Record<string, unknown>;
}

export interface AIUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AIResponse {
  id: string;
  model: string;
  content: string;
  finishReason: string | null;
  usage: AIUsage;
  raw?: unknown;
}

interface OpenRouterResponse {
  id?: string;
  model?: string;
  choices?: Array<{
    index?: number;
    message?: {
      role?: string;
      content?: string | null;
    };
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: {
    message?: string;
    code?: number | string;
    metadata?: unknown;
  };
}

export class OpenRouterError extends Error {
  public readonly status: number;
  public readonly code?: number | string;
  public readonly requestId: string;

  constructor(
    message: string,
    status: number,
    requestId: string,
    code?: number | string,
  ) {
    super(message);
    this.name = "OpenRouterError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export class OpenRouterService {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly appUrl: string;
  private readonly appName: string;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;

  constructor() {
    this.apiKey = env.OPENROUTER_API_KEY ?? "";
    this.baseUrl = (
      env.OPENROUTER_BASE_URL ??
      "https://openrouter.ai/api/v1"
    ).replace(/\/+$/, "");

    this.appUrl =
      process.env.OPENROUTER_SITE_URL ??
      process.env.APP_URL ??
      "http://localhost:3000";

    this.appName =
      process.env.OPENROUTER_APP_NAME ??
      "FlutterForge";

    this.timeoutMs = Number(
      process.env.OPENROUTER_TIMEOUT_MS ?? 120000,
    );

    this.maxRetries = Math.max(
      0,
      Number(process.env.OPENROUTER_MAX_RETRIES ?? 3),
    );

    if (!this.apiKey) {
      throw new Error(
        "OPENROUTER_API_KEY is required for OpenRouterService",
      );
    }
  }

  async chat(request: AIRequest): Promise<AIResponse> {
    if (!request.model) {
      throw new Error("AI model is required");
    }

    if (!request.messages.length) {
      throw new Error("At least one message is required");
    }

    const body = {
      model: request.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.2,
      max_tokens: request.maxTokens ?? 8192,
      top_p: request.topP ?? 0.95,
      stream: false,
      ...(request.responseFormat?.type === "json_object"
        ? {
            response_format: {
              type: "json_object",
            },
          }
        : {}),
    };

    let lastError: unknown;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const requestId = randomUUID();

      try {
        const response = await this.fetchWithTimeout(
          `${this.baseUrl}/chat/completions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": this.appUrl,
              "X-Title": this.appName,
              "X-Request-ID": requestId,
            },
            body: JSON.stringify(body),
          },
        );

        const text = await response.text();

        let payload: OpenRouterResponse;

        try {
          payload = JSON.parse(text) as OpenRouterResponse;
        } catch {
          throw new OpenRouterError(
            `Invalid JSON response from OpenRouter: ${text.slice(0, 500)}`,
            response.status,
            requestId,
          );
        }

        if (!response.ok) {
          const message =
            payload.error?.message ??
            `OpenRouter request failed with status ${response.status}`;

          const error = new OpenRouterError(
            message,
            response.status,
            requestId,
            payload.error?.code,
          );

          if (!this.isRetryableStatus(response.status) || attempt === this.maxRetries) {
            throw error;
          }

          lastError = error;
          await this.sleep(this.retryDelay(attempt));
          continue;
        }

        const choice = payload.choices?.[0];

        if (!choice?.message) {
          throw new OpenRouterError(
            "OpenRouter returned no assistant message",
            response.status,
            requestId,
          );
        }

        const content =
          typeof choice.message.content === "string"
            ? choice.message.content
            : "";

        const usage: AIUsage = {
          promptTokens: payload.usage?.prompt_tokens ?? 0,
          completionTokens: payload.usage?.completion_tokens ?? 0,
          totalTokens: payload.usage?.total_tokens ?? 0,
        };

        return {
          id: payload.id ?? requestId,
          model: payload.model ?? request.model,
          content,
          finishReason: choice.finish_reason ?? null,
          usage,
          raw: payload,
        };
      } catch (error) {
        lastError = error;

        if (error instanceof OpenRouterError) {
          if (
            !this.isRetryableStatus(error.status) ||
            attempt === this.maxRetries
          ) {
            throw error;
          }
        } else if (attempt === this.maxRetries) {
          throw error;
        }

        await this.sleep(this.retryDelay(attempt));
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("OpenRouter request failed");
  }

  async generateText(
    model: string,
    messages: AIMessage[],
    options?: Omit<AIRequest, "model" | "messages">,
  ): Promise<AIResponse> {
    return this.chat({
      model,
      messages,
      ...options,
    });
  }

  async generateJson<T>(
    model: string,
    messages: AIMessage[],
    options?: Omit<AIRequest, "model" | "messages" | "responseFormat">,
  ): Promise<T> {
    const response = await this.chat({
      model,
      messages,
      ...options,
      responseFormat: {
        type: "json_object",
      },
    });

    try {
      return JSON.parse(response.content) as T;
    } catch {
      throw new Error(
        `AI returned invalid JSON. Response: ${response.content.slice(0, 1000)}`,
      );
    }
  }

  private async fetchWithTimeout(
    url: string,
    init: RequestInit,
  ): Promise<Response> {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      controller.abort();
    }, this.timeoutMs);

    try {
      return await fetch(url, {
        ...init,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error(
          `OpenRouter request timed out after ${this.timeoutMs}ms`,
        );
      }

      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  private isRetryableStatus(status: number): boolean {
    return (
      status === 408 ||
      status === 409 ||
      status === 429 ||
      status >= 500
    );
  }

  private retryDelay(attempt: number): number {
    const base = 500 * Math.pow(2, attempt);
    const jitter = Math.floor(Math.random() * 250);
    return Math.min(base + jitter, 10000);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
