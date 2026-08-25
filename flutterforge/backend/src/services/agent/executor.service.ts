import { ToolExecutor } from "./toolExecutor.service";
import { AgentState } from "./state.service";
import { AgentPlan, PlanStep } from "./planner.service";

export interface ExecutionResult {
  success: boolean;
  executed: string[];
  failed: PlanStep[];
  errors: string[];
}

export class Executor {
  constructor(private readonly tools: ToolExecutor) {}

  async execute(
    plan: AgentPlan,
    state: AgentState,
    signal?: AbortSignal,
  ): Promise<ExecutionResult> {
    const executed: string[] = [];
    const failed: PlanStep[] = [];
    const errors: string[] = [];
    let criticalFailure = false;

    for (const step of plan.steps) {
      if (signal?.aborted) {
        throw new Error("Agent execution cancelled");
      }

      const dependenciesSatisfied = step.dependsOn.every(
        dependency => executed.includes(dependency),
      );

      if (!dependenciesSatisfied) {
        if (step.critical) {
          failed.push(step);
          criticalFailure = true;
          errors.push(
            `Dependency failure for step ${step.id}: ${step.description}`,
          );
        }

        continue;
      }

      try {
        const result = await this.tools.execute(
          step.tool,
          {
            ...step.input,
            projectId: state.projectId,
          },
          {
            runId: state.runId,
            signal,
          },
        );

        if (!result.success) {
          failed.push(step);
          errors.push(result.error ?? `Tool failed: ${step.tool}`);

          if (step.critical) {
            criticalFailure = true;
            break;
          }

          continue;
        }

        executed.push(step.id);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);

        failed.push(step);
        errors.push(`${step.tool}: ${message}`);

        if (step.critical) {
          criticalFailure = true;
          break;
        }
      }
    }

    return {
      success: !criticalFailure,
      executed,
      failed,
      errors,
    };
  }
}
