import fs from "node:fs/promises";
import path from "node:path";

export interface DependencyContext {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  dependencyNames: string[];
}

export class DependencyContextService {
  async load(
    projectRoot: string,
  ): Promise<DependencyContext> {
    const pubspec = path.join(
      projectRoot,
      "pubspec.yaml",
    );

    const content = await fs.readFile(
      pubspec,
      "utf8",
    );

    const dependencies: Record<string, string> = {};
    const devDependencies: Record<string, string> = {};

    let section:
      | "dependencies"
      | "dev_dependencies"
      | null = null;

    for (const line of content.split(/\r?\n/)) {
      if (/^dependencies:\s*$/.test(line)) {
        section = "dependencies";
        continue;
      }

      if (/^dev_dependencies:\s*$/.test(line)) {
        section = "dev_dependencies";
        continue;
      }

      if (
        line.length > 0 &&
        !line.startsWith(" ") &&
        !line.startsWith("\t")
      ) {
        section = null;
        continue;
      }

      const match = line.match(
        /^\s{2}([A-Za-z0-9_-]+):\s*(.+?)\s*$/,
      );

      if (!match || !section) {
        continue;
      }

      const [, name, version] = match;

      if (section === "dependencies") {
        dependencies[name] = version;
      } else {
        devDependencies[name] = version;
      }
    }

    return {
      dependencies,
      devDependencies,
      dependencyNames: [
        ...new Set([
          ...Object.keys(dependencies),
          ...Object.keys(devDependencies),
        ]),
      ],
    };
  }
}
