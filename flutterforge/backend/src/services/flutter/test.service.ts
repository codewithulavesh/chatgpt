import { flutterService } from "./flutter.service";

export class TestService {
  test(projectRoot: string, signal?: AbortSignal) {
    return flutterService.execute("flutter", ["test", "--machine"], {
      cwd: projectRoot,
      signal,
      timeoutMs: 300_000,
    });
  }
}

export const testService = new TestService();
