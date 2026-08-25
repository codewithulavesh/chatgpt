import {
  previewSessionService,
  type CreatePreviewOptions,
  type PreviewSession,
} from "./previewSession.service";

export class PreviewService {
  async createPreview(
    options: CreatePreviewOptions,
  ): Promise<PreviewSession> {
    return previewSessionService.create(options);
  }

  async restartPreview(id: string): Promise<PreviewSession> {
    return previewSessionService.restart(id);
  }

  async stopPreview(id: string): Promise<void> {
    await previewSessionService.stop(id);
  }

  getPreview(id: string): PreviewSession | undefined {
    return previewSessionService.get(id);
  }

  listPreviews(projectId?: string): PreviewSession[] {
    return previewSessionService.list(projectId);
  }

  async deletePreview(id: string): Promise<void> {
    await previewSessionService.remove(id);
  }
}

export const previewService = new PreviewService();
