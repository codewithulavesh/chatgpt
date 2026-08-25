import fs from "node:fs/promises";
import path from "node:path";
import { ArchitectureContextService } from "./architectureContext.service";
import { DependencyContextService } from "./dependencyContext.service";
import { FileContextService } from "./fileContext.service";

export interface CompleteProjectContext {
  root: string;
  name: string;
  architecture: Awaited<
    ReturnType<ArchitectureContextService["analyze"]>
  >;
  dependencies: Awaited<
    ReturnType<DependencyContextService["load"]>
  >;
  files: Awaited<
    ReturnType<FileContextService["collectFlutterFiles"]>
  >;
}

export class ProjectContextService {
  private readonly files = new FileContextService();
  private readonly dependencies =
    new DependencyContextService();
  private readonly architecture =
    new ArchitectureContextService();

  async build(
    projectRoot: string,
  ): Promise<CompleteProjectContext> {
    const root = path.resolve(projectRoot);

    const stat = await fs.stat(root).catch(() => null);

    if (!stat?.isDirectory()) {
      throw new Error(
        `Flutter project does not exist: ${projectRoot}`,
      );
    }

    const pubspec = path.join(
      root,
      "pubspec.yaml",
    );

    const pubspecExists = await fs
      .stat(pubspec)
      .then(() => true)
      .catch(() => false);

    if (!pubspecExists) {
      throw new Error(
        "Directory is not a Flutter project: pubspec.yaml missing",
      );
    }

    const flutterFiles =
      await this.files.collectFlutterFiles(
        root,
        500,
      );

    return {
      root,
      name: path.basename(root),
      architecture:
        await this.architecture.analyze(root),
      dependencies:
        await this.dependencies.load(root),
      files: flutterFiles,
    };
  }
}
