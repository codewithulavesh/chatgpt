import {
  websocketService,
  type WebSocketEvent,
} from "./websocket.service";

export interface GenerationStartedData {
  prompt: string;
  model?: string;
}

export interface GenerationProgressData {
  stage:
    | "planning"
    | "context"
    | "generation"
    | "execution"
    | "validation"
    | "repair"
    | "building";
  message: string;
  progress?: number;
  tool?: string;
  filePath?: string;
}

export interface GenerationCompletedData {
  filesChanged: string[];
  durationMs: number;
  summary?: string;
}

export interface GenerationFailedData {
  message: string;
  code?: string;
  recoverable: boolean;
}

export class GenerationStreamService {
  started(
    projectId: string,
    generationId: string,
    data: GenerationStartedData,
  ): void {
    this.emit(
      projectId,
      generationId,
      "generation.started",
      data,
    );
  }

  progress(
    projectId: string,
    generationId: string,
    data: GenerationProgressData,
  ): void {
    this.emit(
      projectId,
      generationId,
      "generation.progress",
      data,
    );
  }

  completed(
    projectId: string,
    generationId: string,
    data: GenerationCompletedData,
  ): void {
    this.emit(
      projectId,
      generationId,
      "generation.completed",
      data,
    );
  }

  failed(
    projectId: string,
    generationId: string,
    data: GenerationFailedData,
  ): void {
    this.emit(
      projectId,
      generationId,
      "generation.failed",
      data,
    );
  }

  private emit<T>(
    projectId: string,
    generationId: string,
    type: WebSocketEvent<T>["type"],
    data: T,
  ): void {
    websocketService.broadcast(
      {
        id: crypto.randomUUID(),
        type,
        timestamp: new Date().toISOString(),
        projectId,
        generationId,
        data,
      },
      projectId,
    );
  }
}

export const generationStreamService =
  new GenerationStreamService();
