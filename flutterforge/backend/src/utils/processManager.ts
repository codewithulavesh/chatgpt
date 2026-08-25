import type {
  ChildProcess,
} from "node:child_process";

export class ProcessManager {
  private readonly processes =
    new Map<string, ChildProcess>();

  register(
    id: string,
    process: ChildProcess,
  ): void {
    this.processes.set(
      id,
      process,
    );

    process.once(
      "exit",
      () => {
        this.processes.delete(id);
      },
    );
  }

  get(
    id: string,
  ): ChildProcess | undefined {
    return this.processes.get(id);
  }

  stop(id: string): boolean {
    const process =
      this.processes.get(id);

    if (!process) {
      return false;
    }

    try {
      process.kill("SIGTERM");
    } finally {
      this.processes.delete(id);
    }

    return true;
  }

  stopAll(): void {
    for (
      const process
      of this.processes.values()
    ) {
      try {
        process.kill("SIGTERM");
      } catch {
        // The process may already have exited.
      }
    }

    this.processes.clear();
  }

  size(): number {
    return this.processes.size;
  }
}

export const processManager =
  new ProcessManager();
