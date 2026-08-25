import crypto from "node:crypto";

export type AgentStatus =
  | "idle"
  | "planning"
  | "executing"
  | "validating"
  | "repairing"
  | "completed"
  | "failed"
  | "cancelled";

export type AgentProgressPhase =
  | "planning"
  | "creating_project"
  | "creating_file"
  | "running_pub_get"
  | "running_analyze"
  | "fixing_error"
  | "building_preview"
  | "ready";

export interface AgentProgress {
  phase: AgentProgressPhase;
  message: string;
  path?: string;
  timestamp: string;
}

export interface AgentEvent {
  id: string;
  timestamp: string;
  type:
    | "state"
    | "plan"
    | "tool_start"
    | "tool_end"
    | "validation"
    | "error"
    | "repair";
  data: Record<string, unknown>;
}

export interface AgentState {
  runId: string;
  projectId: string;
  userId?: string;
  prompt: string;
  status: AgentStatus;
  iteration: number;
  maxIterations: number;
  changedFiles: Set<string>;
  createdFiles: Set<string>;
  deletedFiles: Set<string>;
  errors: string[];
  warnings: string[];
  events: AgentEvent[];
  progress: AgentProgress[];
  metadata: Record<string, unknown>;
}

export class AgentStateStore {
  private readonly states = new Map<string, AgentState>();

  create(input: {
    projectId: string;
    userId?: string;
    prompt: string;
    maxIterations: number;
  }): AgentState {
    const runId = crypto.randomUUID();

    const state: AgentState = {
      runId,
      projectId: input.projectId,
      userId: input.userId,
      prompt: input.prompt,
      status: "idle",
      iteration: 0,
      maxIterations: input.maxIterations,
      changedFiles: new Set(),
      createdFiles: new Set(),
      deletedFiles: new Set(),
      errors: [],
      warnings: [],
      events: [],
      progress: [],
      metadata: {},
    };

    this.states.set(runId, state);
    return state;
  }

  get(runId: string): AgentState {
    const state = this.states.get(runId);

    if (!state) {
      throw new Error(`Agent run not found: ${runId}`);
    }

    return state;
  }

  update(runId: string, patch: Partial<AgentState>): AgentState {
    const state = this.get(runId);
    Object.assign(state, patch);
    return state;
  }

  event(
    runId: string,
    type: AgentEvent["type"],
    data: Record<string, unknown>,
  ): AgentEvent {
    const event: AgentEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      type,
      data,
    };

    this.get(runId).events.push(event);
    return event;
  }

  markFileChanged(runId: string, file: string): void {
    this.get(runId).changedFiles.add(file);
  }

  markFileCreated(runId: string, file: string): void {
    const state = this.get(runId);
    state.createdFiles.add(file);
    state.changedFiles.add(file);
  }

  markFileDeleted(runId: string, file: string): void {
    const state = this.get(runId);
    state.deletedFiles.add(file);
    state.changedFiles.add(file);
  }

  addError(runId: string, error: string): void {
    this.get(runId).errors.push(error);
  }

  addWarning(runId: string, warning: string): void {
    this.get(runId).warnings.push(warning);
  }

  progress(
    runId: string,
    phase: AgentProgressPhase,
    message: string,
    path?: string,
  ): AgentProgress {
    const update: AgentProgress = {
      phase,
      message,
      timestamp: new Date().toISOString(),
      ...(path ? { path } : {}),
    };

    this.get(runId).progress.push(update);
    this.event(runId, "state", { progress: update });
    return update;
  }

  delete(runId: string): void {
    this.states.delete(runId);
  }
}
