import { Planner, AgentPlan } from "./planner.service";
import { Executor } from "./executor.service";
import { AgentValidator } from "./validator.service";
import { AgentState } from "./state.service";

export interface RecoveryResult {
  recovered: boolean;
  plan?: AgentPlan;
  errors: string[];
}

export class ErrorRecovery {
  constructor(
    private readonly planner: Planner,
    private readonly executor: Executor,
    private readonly validator: AgentValidator,
  ) {}

  async recover(
    state: AgentState,
    errors: string[],
    signal?: AbortSignal,
  ): Promise<RecoveryResult> {
    if (signal?.aborted) {
      return {
        recovered: false,
        errors: ["Recovery cancelled"],
      };
    }

    let plan: AgentPlan;

    if (process.env.LLM_API_KEY || process.env.OPENROUTER_API_KEY) {
      plan = await this.planner.createRepairPlan({
        projectId: state.projectId,
        errors,
        originalPrompt: state.prompt,
      });
    } else {
      const recoveryPrompt = [
        "Repair the Flutter project.",
        `Original request: ${state.prompt}`,
        "Detected errors:",
        ...errors.map(error => `- ${error}`),
        "Inspect the project before modifying files.",
        "Make the smallest safe changes required.",
        "Do not delete working functionality.",
      ].join("\n");

      plan = await this.planner.createPlan({
        projectId: state.projectId,
        prompt: recoveryPrompt,
      });
    }

    const execution = await this.executor.execute(
      plan,
      state,
      signal,
    );

    if (!execution.success) {
      return {
        recovered: false,
        plan,
        errors: execution.errors,
      };
    }

    const validation = await this.validator.validate(state, {
      tests: true,
      build: true,
      signal,
    });

    return {
      recovered: validation.valid,
      plan,
      errors: validation.errors,
    };
  }
}
