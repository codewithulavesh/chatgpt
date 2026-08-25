import {
  AIMessage,
  AIResponse,
  OpenRouterService,
} from "./openrouter.service";
import { NemotronService } from "./nemotron.service";
import { env } from "../../config/env";

export type AIModelRole =
  | "planning"
  | "generation"
  | "repair"
  | "analysis"
  | "fast"
  | "fallback";

export interface ModelDefinition {
  id: string;
  role: AIModelRole;
  priority: number;
  temperature: number;
  maxTokens: number;
}

export interface RoutedRequest {
  role: AIModelRole;
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;
}

export class ModelRouterService {
  private readonly openRouter: OpenRouterService;
  private readonly nemotron: NemotronService;
  private readonly models: ModelDefinition[];

  constructor(
    openRouter?: OpenRouterService,
    nemotron?: NemotronService,
  ) {
    this.openRouter = openRouter ?? new OpenRouterService();
    this.nemotron = nemotron ?? new NemotronService(this.openRouter);

    this.models = this.loadModels();
  }

  async generate(request: RoutedRequest): Promise<AIResponse> {
    const candidates = this.getCandidates(request.role);

    if (!candidates.length) {
      throw new Error(`No AI model configured for role: ${request.role}`);
    }

    let lastError: unknown;

    for (const model of candidates) {
      try {
        if (model.id === this.nemotron.getModel()) {
          return await this.nemotron.generate(request.messages, {
            temperature:
              request.temperature ?? model.temperature,
            maxTokens:
              request.maxTokens ?? model.maxTokens,
          });
        }

        return await this.openRouter.chat({
          model: model.id,
          messages: request.messages,
          temperature:
            request.temperature ?? model.temperature,
          maxTokens:
            request.maxTokens ?? model.maxTokens,
        });
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error("All configured AI models failed");
  }

  getModelForRole(role: AIModelRole): ModelDefinition {
    const model = this.getCandidates(role)[0];

    if (!model) {
      throw new Error(`No model available for role ${role}`);
    }

    return model;
  }

  private getCandidates(role: AIModelRole): ModelDefinition[] {
    return this.models
      .filter(
        (model) =>
          model.role === role ||
          model.role === "fallback",
      )
      .sort((a, b) => a.priority - b.priority);
  }

  private loadModels(): ModelDefinition[] {
    const nemotronModel =
      env.NEMOTRON_MODEL ??
      env.DEFAULT_MODEL ??
      "nvidia/llama-3.1-nemotron-ultra-253b-v1";

    const planningModel =
      process.env.AI_PLANNING_MODEL ??
      nemotronModel;

    const generationModel =
      process.env.AI_GENERATION_MODEL ??
      nemotronModel;

    const repairModel =
      process.env.AI_REPAIR_MODEL ??
      nemotronModel;

    const analysisModel =
      process.env.AI_ANALYSIS_MODEL ??
      nemotronModel;

    const fastModel =
      process.env.AI_FAST_MODEL ??
      process.env.AI_GENERATION_MODEL ??
      nemotronModel;

    return [
      {
        id: planningModel,
        role: "planning",
        priority: 1,
        temperature: 0.1,
        maxTokens: 8192,
      },
      {
        id: generationModel,
        role: "generation",
        priority: 1,
        temperature: 0.2,
        maxTokens: 16384,
      },
      {
        id: repairModel,
        role: "repair",
        priority: 1,
        temperature: 0.1,
        maxTokens: 16384,
      },
      {
        id: analysisModel,
        role: "analysis",
        priority: 1,
        temperature: 0.1,
        maxTokens: 8192,
      },
      {
        id: fastModel,
        role: "fast",
        priority: 1,
        temperature: 0.2,
        maxTokens: 4096,
      },
      {
        id: nemotronModel,
        role: "fallback",
        priority: 100,
        temperature: 0.15,
        maxTokens: 16384,
      },
    ];
  }
}
