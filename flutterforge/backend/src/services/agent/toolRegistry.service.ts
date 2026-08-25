import { createDirectoryTool } from "./tools/createDirectory.tool";
import { deleteFileTool } from "./tools/deleteFile.tool";
import { editFileTool } from "./tools/editFile.tool";
import { flutterAnalyzeTool } from "./tools/flutterAnalyze.tool";
import { flutterBuildTool } from "./tools/flutterBuild.tool";
import { flutterCreateTool } from "./tools/flutterCreate.tool";
import { flutterDevicesTool } from "./tools/flutterDevices.tool";
import { flutterPubGetTool } from "./tools/flutterPubGet.tool";
import { flutterRunTool } from "./tools/flutterRun.tool";
import { flutterTestTool } from "./tools/flutterTest.tool";
import { getBuildErrorsTool } from "./tools/getBuildErrors.tool";
import { getProjectTreeTool } from "./tools/getProjectTree.tool";
import { readFileTool } from "./tools/readFile.tool";
import { searchFilesTool } from "./tools/searchFiles.tool";
import { writeFileTool } from "./tools/writeFile.tool";

export interface ToolContext {
  runId: string;
  signal?: AbortSignal;
}

export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
  changedFiles?: string[];
}

export interface AgentTool {
  name: string;
  description: string;
  execute(
    input: Record<string, unknown>,
    context: ToolContext,
  ): Promise<ToolResult>;
}

export class ToolRegistry {
  private readonly tools = new Map<string, AgentTool>();

  constructor() {
    [
      createDirectoryTool,
      deleteFileTool,
      editFileTool,
      flutterAnalyzeTool,
      flutterBuildTool,
      flutterCreateTool,
      flutterDevicesTool,
      flutterPubGetTool,
      flutterRunTool,
      flutterTestTool,
      getBuildErrorsTool,
      getProjectTreeTool,
      readFileTool,
      searchFilesTool,
      writeFileTool,
    ].forEach(tool => this.register(tool));
  }

  register(tool: AgentTool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Duplicate agent tool: ${tool.name}`);
    }

    this.tools.set(tool.name, tool);
  }

  get(name: string): AgentTool {
    const tool = this.tools.get(name);

    if (!tool) {
      throw new Error(`Unknown agent tool: ${name}`);
    }

    return tool;
  }

  has(name: string): boolean {
    return this.tools.has(name);
  }

  list(): AgentTool[] {
    return [...this.tools.values()];
  }
}
