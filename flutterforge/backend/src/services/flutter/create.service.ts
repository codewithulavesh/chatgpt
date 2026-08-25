import { flutterService } from "./flutter.service";

export class CreateService {
  create(projectRoot: string, projectName: string, org = "com.flutterforge") {
    return flutterService.execute(
      "flutter",
      ["create", "--org", org, "--project-name", projectName, projectRoot],
      { cwd: projectRoot, timeoutMs: 180_000 },
    );
  }
}

export const createService = new CreateService();
