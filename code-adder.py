from pathlib import Path
from textwrap import dedent

ROOT = Path("/Applications/chatgpt/flutterforge/backend")

FILES = {
"src/schemas/file.schema.ts": r'''
import { z } from "zod";

export const filePathSchema = z.object({
  path: z.string().min(1).max(1024),
});

export const readFileSchema = filePathSchema;

export const writeFileSchema = z.object({
  path: z.string().min(1).max(1024),
  content: z.string().max(5_000_000),
});

export const editFileSchema = z.object({
  path: z.string().min(1).max(1024),
  oldContent: z.string().min(1).max(5_000_000),
  newContent: z.string().max(5_000_000),
  expectedOccurrences: z.number().int().positive().max(100).default(1),
});

export const searchFilesSchema = z.object({
  query: z.string().min(1).max(500),
  path: z.string().max(1024).optional(),
  extensions: z.array(z.string().regex(/^\.[A-Za-z0-9_-]+$/)).max(50).optional(),
  maxResults: z.number().int().positive().max(1000).default(100),
});

export const treeSchema = z.object({
  path: z.string().max(1024).optional(),
  maxDepth: z.number().int().min(0).max(30).default(10),
});

export const deleteFileSchema = filePathSchema;
export const createDirectorySchema = filePathSchema;

export type WriteFileInput = z.infer<typeof writeFileSchema>;
export type EditFileInput = z.infer<typeof editFileSchema>;
export type SearchFilesInput = z.infer<typeof searchFilesSchema>;
''',

"src/schemas/project.schema.ts": r'''
import { z } from "zod";

export const projectIdSchema = z.object({
  id: z.string().min(1).max(128),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(5000).optional(),
  flutterVersion: z.string().max(100).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(5000).optional(),
  status: z.enum(["active", "archived"]).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
''',

"src/services/files/file.service.ts": r'''
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { secureProjectPath } from "../../utils/pathSecurity";
import { AppError } from "../../utils/errors";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export class FileService {
  async exists(projectRoot: string, relativePath: string): Promise<boolean> {
    const target = secureProjectPath(projectRoot, relativePath);
    try {
      await fs.access(target);
      return true;
    } catch {
      return false;
    }
  }

  async read(projectRoot: string, relativePath: string): Promise<string> {
    const target = secureProjectPath(projectRoot, relativePath);
    const stat = await fs.stat(target);

    if (!stat.isFile()) {
      throw new AppError("NOT_A_FILE", "Requested path is not a file", 400);
    }

    if (stat.size > MAX_FILE_SIZE) {
      throw new AppError("FILE_TOO_LARGE", "File exceeds the configured size limit", 413);
    }

    return fs.readFile(target, "utf8");
  }

  async write(projectRoot: string, relativePath: string, content: string): Promise<void> {
    if (Buffer.byteLength(content, "utf8") > MAX_FILE_SIZE) {
      throw new AppError("FILE_TOO_LARGE", "File exceeds the configured size limit", 413);
    }

    const target = secureProjectPath(projectRoot, relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });

    const temp = `${target}.${randomUUID()}.tmp`;
    await fs.writeFile(temp, content, { encoding: "utf8", mode: 0o600 });
    await fs.rename(temp, target);
  }

  async delete(projectRoot: string, relativePath: string): Promise<void> {
    const target = secureProjectPath(projectRoot, relativePath);
    const stat = await fs.lstat(target);

    if (stat.isDirectory()) {
      throw new AppError("IS_DIRECTORY", "Refusing to delete a directory with file operation", 400);
    }

    await fs.unlink(target);
  }

  async createDirectory(projectRoot: string, relativePath: string): Promise<void> {
    const target = secureProjectPath(projectRoot, relativePath);
    await fs.mkdir(target, { recursive: true });
  }
}

export const fileService = new FileService();
''',

"src/services/files/patch.service.ts": r'''
import { fileService } from "./file.service";
import { AppError } from "../../utils/errors";

export class PatchService {
  async replace(
    projectRoot: string,
    relativePath: string,
    oldContent: string,
    newContent: string,
    expectedOccurrences = 1,
  ) {
    const current = await fileService.read(projectRoot, relativePath);
    const occurrences = current.split(oldContent).length - 1;

    if (occurrences !== expectedOccurrences) {
      throw new AppError(
        "PATCH_CONFLICT",
        `Expected ${expectedOccurrences} occurrence(s), found ${occurrences}`,
        409,
      );
    }

    const updated = current.replace(oldContent, newContent);
    await fileService.write(projectRoot, relativePath, updated);

    return {
      path: relativePath,
      occurrences,
      changed: updated !== current,
    };
  }
}

export const patchService = new PatchService();
''',

"src/services/files/search.service.ts": r'''
import fs from "node:fs/promises";
import path from "node:path";
import { secureProjectPath } from "../../utils/pathSecurity";

export interface SearchResult {
  path: string;
  line: number;
  text: string;
}

const DEFAULT_IGNORES = new Set([
  ".git", ".dart_tool", "build", ".idea", ".gradle", "node_modules", ".DS_Store",
]);

export class SearchService {
  async search(
    projectRoot: string,
    query: string,
    relativeRoot = ".",
    extensions?: string[],
    maxResults = 100,
  ): Promise<SearchResult[]> {
    const root = secureProjectPath(projectRoot, relativeRoot);
    const results: SearchResult[] = [];
    const extensionSet = extensions ? new Set(extensions) : undefined;

    const walk = async (dir: string) => {
      if (results.length >= maxResults) return;

      const entries = await fs.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        if (results.length >= maxResults) return;
        if (DEFAULT_IGNORES.has(entry.name)) continue;

        const absolute = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          await walk(absolute);
          continue;
        }

        if (!entry.isFile()) continue;
        if (extensionSet && !extensionSet.has(path.extname(entry.name))) continue;

        try {
          const stat = await fs.stat(absolute);
          if (stat.size > 2 * 1024 * 1024) continue;

          const text = await fs.readFile(absolute, "utf8");
          const lines = text.split(/\r?\n/);

          lines.forEach((line, index) => {
            if (results.length < maxResults && line.toLowerCase().includes(query.toLowerCase())) {
              results.push({
                path: path.relative(projectRoot, absolute),
                line: index + 1,
                text: line.slice(0, 2000),
              });
            }
          });
        } catch {
          // Binary/unreadable files are intentionally skipped.
        }
      }
    };

    await walk(root);
    return results;
  }
}

export const searchService = new SearchService();
''',

"src/services/files/tree.service.ts": r'''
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
''',

"src/services/files/watcher.service.ts": r'''
import fs from "node:fs";
import path from "node:path";
import { EventEmitter } from "node:events";

export interface FileChangeEvent {
  projectRoot: string;
  path: string;
  type: "rename" | "change";
}

export class WatcherService extends EventEmitter {
  private watchers = new Map<string, fs.FSWatcher>();

  watch(projectRoot: string): void {
    if (this.watchers.has(projectRoot)) return;

    const watcher = fs.watch(projectRoot, { recursive: true }, (eventType, filename) => {
      if (!filename) return;
      const relative = filename.toString();

      if (
        relative.startsWith(".git") ||
        relative.startsWith(".dart_tool") ||
        relative.startsWith("build")
      ) {
        return;
      }

      this.emit("change", {
        projectRoot,
        path: path.normalize(relative),
        type: eventType,
      } satisfies FileChangeEvent);
    });

    watcher.on("error", (error) => this.emit("error", error));
    this.watchers.set(projectRoot, watcher);
  }

  close(projectRoot: string): void {
    const watcher = this.watchers.get(projectRoot);
    if (!watcher) return;
    watcher.close();
    this.watchers.delete(projectRoot);
  }

  closeAll(): void {
    for (const root of this.watchers.keys()) this.close(root);
  }
}

export const watcherService = new WatcherService();
''',

"src/services/flutter/flutter.service.ts": r'''
import { spawn } from "node:child_process";
import { AppError } from "../../utils/errors";

export interface FlutterCommandResult {
  command: string;
  args: string[];
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface FlutterCommandOptions {
  cwd: string;
  timeoutMs?: number;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
}

export class FlutterService {
  async execute(
    command: string,
    args: string[],
    options: FlutterCommandOptions,
  ): Promise<FlutterCommandResult> {
    const timeoutMs = options.timeoutMs ?? 300_000;
    const started = Date.now();

    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: options.cwd,
        env: { ...process.env, ...options.env },
        shell: false,
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let settled = false;

      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        options.signal?.removeEventListener("abort", abort);
        fn();
      };

      const abort = () => {
        child.kill("SIGTERM");
        finish(() => reject(new AppError("PROCESS_ABORTED", "Flutter process aborted", 499)));
      };

      const timer = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => child.kill("SIGKILL"), 3000).unref();
        finish(() =>
          reject(new AppError("PROCESS_TIMEOUT", `Flutter command exceeded ${timeoutMs}ms`, 504)),
        );
      }, timeoutMs);

      options.signal?.addEventListener("abort", abort, { once: true });

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
        if (stdout.length > 10_000_000) child.kill("SIGTERM");
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
        if (stderr.length > 10_000_000) child.kill("SIGTERM");
      });

      child.on("error", (error: NodeJS.ErrnoException) => {
        finish(() =>
          reject(new AppError("PROCESS_START_FAILED", error.message, 500, { code: error.code })),
        );
      });

      child.on("close", (code) => {
        finish(() =>
          resolve({
            command,
            args,
            exitCode: code ?? -1,
            stdout,
            stderr,
            durationMs: Date.now() - started,
          }),
        );
      });
    });
  }

  async version(cwd: string) {
    return this.execute("flutter", ["--version", "--machine"], { cwd, timeoutMs: 30_000 });
  }
}

export const flutterService = new FlutterService();
''',

"src/services/flutter/analyze.service.ts": r'''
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
''',

"src/services/flutter/build.service.ts": r'''
import { flutterService } from "./flutter.service";

export type BuildTarget = "web" | "apk" | "appbundle" | "ios";

export class BuildService {
  build(projectRoot: string, target: BuildTarget = "web", signal?: AbortSignal) {
    const args =
      target === "web"
        ? ["build", "web", "--release"]
        : target === "apk"
          ? ["build", "apk", "--release"]
          : target === "appbundle"
            ? ["build", "appbundle", "--release"]
            : ["build", "ios", "--release", "--no-codesign"];

    return flutterService.execute("flutter", args, {
      cwd: projectRoot,
      signal,
      timeoutMs: 900_000,
    });
  }
}

export const buildService = new BuildService();
''',

"src/services/flutter/create.service.ts": r'''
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
''',

"src/services/flutter/device.service.ts": r'''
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
''',

"src/services/flutter/pub.service.ts": r'''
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
''',

"src/services/flutter/run.service.ts": r'''
import { flutterService } from "./flutter.service";

export class RunService {
  run(projectRoot: string, deviceId?: string, signal?: AbortSignal) {
    const args = ["run", "--machine"];
    if (deviceId) args.push("-d", deviceId);

    return flutterService.execute("flutter", args, {
      cwd: projectRoot,
      signal,
      timeoutMs: 120_000,
    });
  }
}

export const runService = new RunService();
''',

"src/services/flutter/test.service.ts": r'''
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
''',

"src/repositories/project.repository.ts": r'''
import { supabaseService } from "../services/supabase/supabase.service";
import type { CreateProjectInput, UpdateProjectInput } from "../schemas/project.schema";

export class ProjectRepository {
  async create(userId: string, input: CreateProjectInput) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .insert({
        user_id: userId,
        name: input.name,
        description: input.description ?? null,
        flutter_version: input.flutterVersion ?? null,
        status: "active",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async findById(userId: string, id: string) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async list(userId: string) {
    const { data, error } = await supabaseService.client
      .from("projects")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }

  async update(userId: string, id: string, input: UpdateProjectInput) {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name;
    if (input.description !== undefined) payload.description = input.description;
    if (input.status !== undefined) payload.status = input.status;

    const { data, error } = await supabaseService.client
      .from("projects")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(userId: string, id: string) {
    const { error } = await supabaseService.client
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  }
}

export const projectRepository = new ProjectRepository();
''',

"src/repositories/conversation.repository.ts": r'''
import { supabaseService } from "../services/supabase/supabase.service";

export class ConversationRepository {
  async list(userId: string, projectId: string, limit = 100) {
    const { data, error } = await supabaseService.client
      .from("messages")
      .select("*")
      .eq("user_id", userId)
      .eq("project_id", projectId)
      .order("created_at", { ascending: true })
      .limit(Math.min(limit, 500));

    if (error) throw error;
    return data ?? [];
  }

  async create(
    userId: string,
    projectId: string,
    role: "user" | "assistant" | "system" | "tool",
    content: string,
    metadata: Record<string, unknown> = {},
  ) {
    const { data, error } = await supabaseService.client
      .from("messages")
      .insert({
        user_id: userId,
        project_id: projectId,
        role,
        content,
        metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export const conversationRepository = new ConversationRepository();
''',

"src/services/supabase/supabase.service.ts": r'''
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { env } from "../../config/env";

export class SupabaseService {
  readonly client: SupabaseClient;

  constructor() {
    this.client = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      db: { schema: "public" },
    });
  }
}

export const supabaseService = new SupabaseService();
''',

"src/services/supabase/projectRepository.ts": r'''
import { projectRepository } from "../../repositories/project.repository";

export { projectRepository };
''',

"src/services/supabase/messageRepository.ts": r'''
import { conversationRepository } from "../../repositories/conversation.repository";

export { conversationRepository };
''',

"src/services/supabase/generationRepository.ts": r'''
import { supabaseService } from "./supabase.service";

export class GenerationRepository {
  async create(userId: string, projectId: string, input: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .insert({ user_id: userId, project_id: projectId, ...input })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(id: string, patch: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .update(patch)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async findById(userId: string, id: string) {
    const { data, error } = await supabaseService.client
      .from("generations")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }
}

export const generationRepository = new GenerationRepository();
''',

"src/services/supabase/versionRepository.ts": r'''
import { supabaseService } from "./supabase.service";

export class VersionRepository {
  async create(userId: string, projectId: string, payload: Record<string, unknown>) {
    const { data, error } = await supabaseService.client
      .from("versions")
      .insert({ user_id: userId, project_id: projectId, ...payload })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async list(userId: string, projectId: string) {
    const { data, error } = await supabaseService.client
      .from("versions")
      .select("*")
      .eq("user_id", userId)
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }
}

export const versionRepository = new VersionRepository();
''',

"src/services/supabase/schema.service.ts": r'''
import { supabaseService } from "./supabase.service";

export class SchemaService {
  async healthCheck() {
    const { error } = await supabaseService.client
      .from("projects")
      .select("id")
      .limit(1);

    return { ok: !error, error: error?.message ?? null };
  }
}

export const schemaService = new SchemaService();
''',

"src/services/supabase/migration.service.ts": r'''
import { schemaService } from "./schema.service";

export class MigrationService {
  async verify() {
    return schemaService.healthCheck();
  }
}

export const migrationService = new MigrationService();
''',

"src/controllers/file.controller.ts": r'''
import { Request, Response, NextFunction } from "express";
import { fileService } from "../services/files/file.service";
import { patchService } from "../services/files/patch.service";
import { searchService } from "../services/files/search.service";
import { treeService } from "../services/files/tree.service";

function projectRoot(req: Request): string {
  const root = req.app.locals.projectRootResolver?.(req.params.projectId);
  if (!root) throw new Error("Project root resolver is not configured");
  return root;
}

export const fileController = {
  async read(req: Request, res: Response, next: NextFunction) {
    try {
      const content = await fileService.read(projectRoot(req), req.params.path);
      res.json({ path: req.params.path, content });
    } catch (e) { next(e); }
  },

  async write(req: Request, res: Response, next: NextFunction) {
    try {
      await fileService.write(projectRoot(req), req.body.path, req.body.content);
      res.status(201).json({ success: true, path: req.body.path });
    } catch (e) { next(e); }
  },

  async patch(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await patchService.replace(
        projectRoot(req),
        req.body.path,
        req.body.oldContent,
        req.body.newContent,
        req.body.expectedOccurrences,
      );
      res.json(result);
    } catch (e) { next(e); }
  },

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await searchService.search(
        projectRoot(req),
        req.body.query,
        req.body.path ?? ".",
        req.body.extensions,
        req.body.maxResults,
      );
      res.json({ results: result });
    } catch (e) { next(e); }
  },

  async tree(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await treeService.getTree(
        projectRoot(req),
        req.body.path ?? ".",
        req.body.maxDepth,
      );
      res.json(result);
    } catch (e) { next(e); }
  },
};
''',

"src/routes/file.routes.ts": r'''
import { Router } from "express";
import { fileController } from "../controllers/file.controller";
import { validation } from "../middleware/validation";
import {
  readFileSchema,
  writeFileSchema,
  editFileSchema,
  searchFilesSchema,
  treeSchema,
} from "../schemas/file.schema";

const router = Router();

router.get("/:projectId/read/:path(*)", validation(readFileSchema), fileController.read);
router.post("/:projectId/write", validation(writeFileSchema), fileController.write);
router.post("/:projectId/patch", validation(editFileSchema), fileController.patch);
router.post("/:projectId/search", validation(searchFilesSchema), fileController.search);
router.post("/:projectId/tree", validation(treeSchema), fileController.tree);

export default router;
''',

"backend/.env": r'''
NODE_ENV=development
PORT=4000
HOST=127.0.0.1
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_ANON_KEY=
JWT_SECRET=
PROJECTS_ROOT=/Applications/chatgpt/flutterforge/projects
EXPORTS_ROOT=/Applications/chatgpt/flutterforge/exports
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
''',
}

def write_files():
    for rel, content in FILES.items():
        path = ROOT / rel
        path.parent.mkdir(parents=True, exist_ok=True)

        # Never overwrite a real .env containing credentials.
        if rel == "backend/.env":
            actual = ROOT / ".env"
            if actual.exists() and actual.stat().st_size > 0:
                print(f"SKIP existing credentials: {actual}")
                continue
            actual.write_text(content.lstrip(), encoding="utf-8")
            print(f"WROTE {actual}")
            continue

        path.write_text(dedent(content).lstrip(), encoding="utf-8")
        print(f"WROTE {path}")

if __name__ == "__main__":
    write_files()
    print(f"\nInjected {len(FILES)} files.")
    print("Run TypeScript type-checking before starting the backend.")
