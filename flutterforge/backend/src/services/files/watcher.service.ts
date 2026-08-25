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
