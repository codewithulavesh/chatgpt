import { AgentLoop } from "./loop.service";
import { AgentStateStore } from "./state.service";
import { ToolRegistry } from "./toolRegistry.service";
import { ToolExecutor } from "./toolExecutor.service";
import { AgentValidator } from "./validator.service";
import { Planner } from "./planner.service";
import { Executor } from "./executor.service";
import { ErrorRecovery } from "./errorRecovery.service";

export interface AgentRequest {
  projectId: string;
  prompt: string;
  userId?: string;
  maxIterations?: number;
  autoRepair?: boolean;
  validate?: boolean;
  signal?: AbortSignal;
}

export interface AgentResult {
  success: boolean;
  projectId: string;
  iterations: number;
  changedFiles: string[];
  errors: string[];
  warnings: string[];
  summary: string;
  state: Record<string, unknown>;
}

export class AgentService {
  private readonly loop: AgentLoop;

  constructor() {
    const state = new AgentStateStore();
    const registry = new ToolRegistry();
    const toolExecutor = new ToolExecutor(registry, state);
    const planner = new Planner();
    const executor = new Executor(toolExecutor);
    const validator = new AgentValidator();
    const recovery = new ErrorRecovery(planner, executor, validator);

    this.loop = new AgentLoop(
      state,
      planner,
      executor,
      validator,
      recovery,
    );
  }

  async run(request: AgentRequest): Promise<AgentResult> {
    if (!request.projectId?.trim()) {
      throw new Error("projectId is required");
    }

    if (!request.prompt?.trim()) {
      throw new Error("prompt is required");
    }

    return this.loop.run({
      ...request,
      maxIterations: Math.min(
        Math.max(request.maxIterations ?? 20, 1),
        100,
      ),
      autoRepair: request.autoRepair ?? true,
      validate: request.validate ?? true,
    });
  }
}

export const agentService = new AgentService();
