import { AgentStateStore } from "./state.service";
import { ToolContext, ToolRegistry, ToolResult } from "./toolRegistry.service";

export class ToolExecutor {
  constructor(
    private readonly registry: ToolRegistry,
    private readonly state: AgentStateStore,
  ) {}

  async execute(
    name: string,
    input: Record<string, unknown>,
    context: ToolContext,
  ): Promise<ToolResult> {
    const tool = this.registry.get(name);

    const progressByTool: Record<string, ["creating_project" | "creating_file" | "running_pub_get" | "running_analyze" | "building_preview", string]> = {
      flutterCreate: ["creating_project", "Creating project..."],
      writeFile: ["creating_file", "Creating file..."],
      editFile: ["creating_file", "Updating file..."],
      flutterPubGet: ["running_pub_get", "Running flutter pub get"],
      flutterAnalyze: ["running_analyze", "Running flutter analyze"],
      flutterBuild: ["building_preview", "Building preview..."],
    };
    const progress = progressByTool[name];
    if (progress) {
      this.state.progress(context.runId, progress[0], progress[1]);
    }

    this.state.event(context.runId, "tool_start", {
      tool: name,
      input,
    });

    try {
      const result = await tool.execute(input, context);

      if (result.changedFiles) {
        for (const file of result.changedFiles) {
          this.state.markFileChanged(context.runId, file);
        }
      }

      this.state.event(context.runId, "tool_end", {
        tool: name,
        success: result.success,
        error: result.error,
      });

      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      this.state.event(context.runId, "error", {
        tool: name,
        error: message,
      });

      return {
        success: false,
        error: message,
      };
    }
  }
}
