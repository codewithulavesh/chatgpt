import { flutterService } from "./flutter.service";

export class AnalyzeService {
  analyze(projectRoot: string, signal?: AbortSignal) {
    return flutterService.execute("flutter", ["analyze", "--no-pub"], {
      cwd: projectRoot,
      signal,
      timeoutMs: 180_000,
    });
  }
}

export const analyzeService = new AnalyzeService();
