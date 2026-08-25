import { Planner } from "./planner.service";
import { Executor } from "./executor.service";
import { AgentStateStore } from "./state.service";
import { AgentValidator } from "./validator.service";
import { ErrorRecovery } from "./errorRecovery.service";

export interface LoopRequest {
  projectId: string;
  prompt: string;
  userId?: string;
  maxIterations: number;
  autoRepair: boolean;
  validate: boolean;
  signal?: AbortSignal;
}

export interface LoopResult {
  success: boolean;
  projectId: string;
  iterations: number;
  changedFiles: string[];
  errors: string[];
  warnings: string[];
  summary: string;
  progress: import("./state.service").AgentProgress[];
  state: Record<string, unknown>;
}

export class AgentLoop {
  constructor(
    private readonly states: AgentStateStore,
    private readonly planner: Planner,
    private readonly executor: Executor,
    private readonly validator: AgentValidator,
    private readonly recovery: ErrorRecovery,
  ) {}

  async run(request: LoopRequest): Promise<LoopResult> {
    const state = this.states.create({
      projectId: request.projectId,
      ...(request.userId ? { userId: request.userId } : {}),
      prompt: request.prompt,
      maxIterations: request.maxIterations,
    });

    try {
      for (
        state.iteration = 1;
        state.iteration <= state.maxIterations;
        state.iteration++
      ) {
        if (request.signal?.aborted) {
          state.status = "cancelled";
          break;
        }

        state.status = "planning";
        this.states.progress(
          state.runId,
          "planning",
          "Planning files and app",
        );
        this.states.event(state.runId, "state", {
          status: state.status,
          iteration: state.iteration,
        });

        const plan = await this.planner.createPlan({
          projectId: request.projectId,
          prompt: request.prompt,
        });

        this.states.event(state.runId, "plan", {
          steps: plan.steps,
        });

        state.status = "executing";

        const execution = await this.executor.execute(
          plan,
          state,
          request.signal,
        );

        if (!execution.success) {
          state.errors.push(...execution.errors);

          if (!request.autoRepair) {
            state.status = "failed";
            break;
          }

          state.status = "repairing";
          this.states.progress(
            state.runId,
            "fixing_error",
            "Fixing error",
          );

          const recovery = await this.recovery.recover(
            state,
            execution.errors,
            request.signal,
          );

          if (recovery.recovered) {
            state.errors.length = 0;
            continue;
          }

          state.errors.push(...recovery.errors);
          state.status = "failed";
          break;
        }

        if (!request.validate) {
          state.status = "completed";
          this.states.progress(
            state.runId,
            "ready",
            "Ready",
          );
          break;
        }

        state.status = "validating";
        this.states.progress(
          state.runId,
          "running_analyze",
          "Running flutter analyze",
        );

        const validation = await this.validator.validate(state, {
          tests: true,
          build: true,
          ...(request.signal ? { signal: request.signal } : {}),
        });

        this.states.event(state.runId, "validation", {
          valid: validation.valid,
          errors: validation.errors,
        });

        if (validation.valid) {
          state.status = "completed";
          this.states.progress(
            state.runId,
            "ready",
            "Ready",
          );
          break;
        }

        state.errors = validation.errors;

        if (!request.autoRepair) {
          state.status = "failed";
          break;
        }

        state.status = "repairing";

        const recovery = await this.recovery.recover(
          state,
          validation.errors,
          request.signal,
        );

        if (!recovery.recovered) {
          state.errors.push(...recovery.errors);
          state.status = "failed";
          break;
        }

        state.errors.length = 0;
      }

      if (
        state.status !== "completed" &&
        state.status !== "cancelled" &&
        state.status !== "failed"
      ) {
        state.status = "failed";
        state.errors.push("Maximum agent iterations exceeded");
      }

      return {
        success: state.status === "completed",
        projectId: state.projectId,
        iterations: state.iteration,
        changedFiles: [...state.changedFiles],
        errors: state.errors,
        warnings: state.warnings,
        summary:
          state.status === "completed"
            ? request.validate
              ? "Flutter project generated and validated successfully."
              : "Flutter project generated successfully."
            : "Flutter project generation failed.",
        state: {
          runId: state.runId,
          status: state.status,
          iteration: state.iteration,
        },
        progress: state.progress,
      };
    } finally {
      this.states.delete(state.runId);
    }
  }
}
