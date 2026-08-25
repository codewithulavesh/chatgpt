import { createServer, type Server } from "node:http";
import { access, stat } from "node:fs/promises";
import path from "node:path";
import { lookup } from "mime-types";

export interface PreviewServerOptions {
  rootPath: string;
  host?: string;
  port?: number;
}

export interface PreviewServerInfo {
  id: string;
  host: string;
  port: number;
  url: string;
  rootPath: string;
}

export class PreviewServerService {
  private readonly servers = new Map<string, {
    server: Server;
    info: PreviewServerInfo;
  }>();

  async start(
    id: string,
    options: PreviewServerOptions,
  ): Promise<PreviewServerInfo> {
    if (this.servers.has(id)) {
      return this.servers.get(id)!.info;
    }

    const rootPath = path.resolve(options.rootPath);
    const host = options.host ?? "127.0.0.1";
    const port = options.port ?? 0;

    await access(path.join(rootPath, "index.html"));

    const server = createServer(async (req, res) => {
      try {
        const requestPath = decodeURIComponent(
          new URL(req.url ?? "/", `http://${host}`).pathname,
        );

        const relative = requestPath === "/"
          ? "index.html"
          : requestPath.replace(/^\/+/, "");

        const candidate = path.resolve(rootPath, relative);

        // Prevent path traversal outside the generated web directory.
        if (
          candidate !== rootPath &&
          !candidate.startsWith(`${rootPath}${path.sep}`)
        ) {
          res.writeHead(403);
          res.end("Forbidden");
          return;
        }

        let filePath = candidate;

        try {
          const fileStat = await stat(filePath);
          if (fileStat.isDirectory()) {
            filePath = path.join(filePath, "index.html");
          }
        } catch {
          // Flutter web uses client-side routing, so unknown routes fall back
          // to index.html instead of returning a server-side 404.
          filePath = path.join(rootPath, "index.html");
        }

        const body = await import("node:fs/promises").then((fs) =>
          fs.readFile(filePath),
        );

        const contentType =
          lookup(filePath) || "application/octet-stream";

        res.writeHead(200, {
          "Content-Type": contentType,
          "Cache-Control": filePath.endsWith("index.html")
            ? "no-cache"
            : "public, max-age=31536000, immutable",
        });
        res.end(body);
      } catch {
        if (!res.headersSent) {
          res.writeHead(404);
          res.end("Not Found");
        }
      }
    });

    await new Promise<void>((resolve, reject) => {
      const onError = (error: NodeJS.ErrnoException) => {
        server.off("listening", onListening);
        reject(error);
      };

      const onListening = () => {
        server.off("error", onError);
        resolve();
      };

      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(port, host);
    });

    const address = server.address();
    if (!address || typeof address === "string") {
      await this.closeServer(server);
      throw new Error("Unable to determine preview server port.");
    }

    const info: PreviewServerInfo = {
      id,
      host,
      port: address.port,
      url: `http://${host}:${address.port}`,
      rootPath,
    };

    this.servers.set(id, { server, info });
    return info;
  }

  async stop(id: string): Promise<void> {
    const entry = this.servers.get(id);
    if (!entry) return;

    await this.closeServer(entry.server);
    this.servers.delete(id);
  }

  async stopAll(): Promise<void> {
    await Promise.all(
      [...this.servers.keys()].map((id) => this.stop(id)),
    );
  }

  get(id: string): PreviewServerInfo | undefined {
    return this.servers.get(id)?.info;
  }

  list(): PreviewServerInfo[] {
    return [...this.servers.values()].map((entry) => entry.info);
  }

  private closeServer(server: Server): Promise<void> {
    return new Promise((resolve) => {
      if (!server.listening) {
        resolve();
        return;
      }

      server.close(() => resolve());
    });
  }
}

export const previewServerService = new PreviewServerService();
