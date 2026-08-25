import {
  websocketService,
  type WebSocketEvent,
} from "./websocket.service";

export interface PreviewStartedData {
  projectId: string;
  previewId: string;
}

export interface PreviewUpdatedData {
  url?: string;
  status:
    | "building"
    | "rebuilding"
    | "ready"
    | "failed"
    | "stopped";
  message?: string;
}

export interface PreviewReadyData {
  url: string;
  previewId: string;
}

export interface PreviewFailedData {
  previewId: string;
  message: string;
  stderr?: string;
}

export class PreviewStreamService {
  started(
    projectId: string,
    previewId: string,
  ): void {
    this.emit(
      projectId,
      previewId,
      "preview.started",
      {
        projectId,
        previewId,
      },
    );
  }

  updated(
    projectId: string,
    previewId: string,
    data: PreviewUpdatedData,
  ): void {
    this.emit(
      projectId,
      previewId,
      "preview.updated",
      data,
    );
  }

  ready(
    projectId: string,
    previewId: string,
    data: PreviewReadyData,
  ): void {
    this.emit(
      projectId,
      previewId,
      "preview.ready",
      data,
    );
  }

  failed(
    projectId: string,
    previewId: string,
    data: PreviewFailedData,
  ): void {
    this.emit(
      projectId,
      previewId,
      "preview.failed",
      data,
    );
  }

  private emit<T>(
    projectId: string,
    previewId: string,
    type: WebSocketEvent<T>["type"],
    data: T,
  ): void {
    websocketService.broadcast(
      {
        id: crypto.randomUUID(),
        type,
        timestamp: new Date().toISOString(),
        projectId,
        previewId,
        data,
      },
      projectId,
    );
  }
}

export const previewStreamService =
  new PreviewStreamService();
