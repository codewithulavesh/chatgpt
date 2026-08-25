import fs from "node:fs/promises";
import path from "node:path";
import { secureProjectPath } from "../../utils/pathSecurity";

const IGNORES = new Set([".git", ".dart_tool", "build", "node_modules", ".idea"]);

export interface TreeNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: TreeNode[];
}

export class TreeService {
  async getTree(projectRoot: string, relativeRoot = ".", maxDepth = 10): Promise<TreeNode> {
    const root = secureProjectPath(projectRoot, relativeRoot);

    const walk = async (absolute: string, depth: number): Promise<TreeNode> => {
      const stat = await fs.stat(absolute);
      const relative = path.relative(projectRoot, absolute) || ".";

      if (!stat.isDirectory()) {
        return { name: path.basename(absolute), path: relative, type: "file" };
      }

      const node: TreeNode = {
        name: path.basename(absolute) || path.basename(projectRoot),
        path: relative,
        type: "directory",
        children: [],
      };

      if (depth >= maxDepth) return node;

      const entries = await fs.readdir(absolute, { withFileTypes: true });
      entries.sort((a, b) => a.name.localeCompare(b.name));

      for (const entry of entries) {
        if (IGNORES.has(entry.name)) continue;
        node.children!.push(await walk(path.join(absolute, entry.name), depth + 1));
      }

      return node;
    };

    return walk(root, 0);
  }
}

export const treeService = new TreeService();
