import { flutterService } from "./flutter.service";

export class PubService {
  get(projectRoot: string) {
    return flutterService.execute("flutter", ["pub", "get"], {
      cwd: projectRoot,
      timeoutMs: 300_000,
    });
  }

  upgrade(projectRoot: string) {
    return flutterService.execute("flutter", ["pub", "upgrade"], {
      cwd: projectRoot,
      timeoutMs: 600_000,
    });
  }
}

export const pubService = new PubService();
