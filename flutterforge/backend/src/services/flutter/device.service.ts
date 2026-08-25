import { flutterService } from "./flutter.service";

export class DeviceService {
  list(projectRoot: string) {
    return flutterService.execute("flutter", ["devices", "--machine"], {
      cwd: projectRoot,
      timeoutMs: 60_000,
    });
  }
}

export const deviceService = new DeviceService();
