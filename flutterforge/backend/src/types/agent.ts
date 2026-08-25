export type AgentStatus =
  | "idle"
  | "planning"
  | "executing"
  | "validating"
  | "completed"
  | "failed"
  | "cancelled";

export type AgentStepStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed";

export interface AgentStep {
  id: string;
  index: number;
  tool: string;
  input: unknown;
  output?: unknown;
  status: AgentStepStatus;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface AgentState {
  generationId: string;
  projectId: string;
  status: AgentStatus;
  currentStep: number;
  maxSteps: number;
  toolCalls: number;
  steps: AgentStep[];
}
