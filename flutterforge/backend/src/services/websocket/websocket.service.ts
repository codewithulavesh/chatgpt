import { randomUUID } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import type { IncomingMessage } from "node:http";

export type WebSocketEventType =
  | "connected"
  | "generation.started"
  | "generation.progress"
  | "generation.completed"
  | "generation.failed"
  | "preview.started"
  | "preview.updated"
  | "preview.ready"
  | "preview.failed"
  | "error"
  | "ping"
  | "pong";

export interface WebSocketEvent<T = unknown> {
  id: string;
  type: WebSocketEventType;
  timestamp: string;
  projectId?: string;
  generationId?: string;
  previewId?: string;
  data?: T;
}

interface Client {
  id: string;
  socket: WebSocket;
  projectIds: Set<string>;
  connectedAt: number;
  lastActivityAt: number;
}

export interface WebSocketServiceOptions {
  heartbeatIntervalMs?: number;
  maxPayloadBytes?: number;
  maxClients?: number;
}

export class WebSocketService {
  private readonly clients = new Map<string, Client>();
  private readonly projectClients = new Map<string, Set<string>>();
  private server?: WebSocketServer;
  private heartbeatTimer?: NodeJS.Timeout;

  private readonly heartbeatIntervalMs: number;
  private readonly maxPayloadBytes: number;
  private readonly maxClients: number;

  constructor(options: WebSocketServiceOptions = {}) {
    this.heartbeatIntervalMs = options.heartbeatIntervalMs ?? 30_000;
    this.maxPayloadBytes = options.maxPayloadBytes ?? 2 * 1024 * 1024;
    this.maxClients = options.maxClients ?? 1000;
  }

  attach(server: WebSocketServer): void {
    if (this.server) {
      throw new Error("WebSocket server is already attached.");
    }

    this.server = server;

    server.on("connection", (socket, request) => {
      this.handleConnection(socket, request);
    });

    this.startHeartbeat();
  }

  broadcast<T>(
    event: WebSocketEvent<T>,
    projectId?: string,
  ): number {
    const clients = projectId
      ? this.getProjectClients(projectId)
      : [...this.clients.values()];

    let delivered = 0;

    for (const client of clients) {
      if (this.send(client.socket, event)) {
        delivered++;
      }
    }

    return delivered;
  }

  sendToClient<T>(
    clientId: string,
    event: WebSocketEvent<T>,
  ): boolean {
    const client = this.clients.get(clientId);

    if (!client) {
      return false;
    }

    return this.send(client.socket, event);
  }

  subscribe(clientId: string, projectId: string): void {
    const client = this.clients.get(clientId);

    if (!client) {
      throw new Error("WebSocket client does not exist.");
    }

    client.projectIds.add(projectId);

    let subscribers = this.projectClients.get(projectId);

    if (!subscribers) {
      subscribers = new Set<string>();
      this.projectClients.set(projectId, subscribers);
    }

    subscribers.add(clientId);
  }

  unsubscribe(clientId: string, projectId: string): void {
    const client = this.clients.get(clientId);

    if (!client) {
      return;
    }

    client.projectIds.delete(projectId);

    const subscribers = this.projectClients.get(projectId);

    if (!subscribers) {
      return;
    }

    subscribers.delete(clientId);

    if (subscribers.size === 0) {
      this.projectClients.delete(projectId);
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }

  getProjectClientCount(projectId: string): number {
    return this.projectClients.get(projectId)?.size ?? 0;
  }

  async shutdown(): Promise<void> {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = undefined;
    }

    for (const client of this.clients.values()) {
      try {
        client.socket.close(1001, "Server shutting down");
      } catch {
        // Ignore sockets that are already closed.
      }
    }

    this.clients.clear();
    this.projectClients.clear();

    if (this.server) {
      await new Promise<void>((resolve) => {
        this.server!.close(() => resolve());
      });

      this.server = undefined;
    }
  }

  private handleConnection(
    socket: WebSocket,
    request: IncomingMessage,
  ): void {
    if (this.clients.size >= this.maxClients) {
      socket.close(1013, "Server capacity reached");
      return;
    }

    socket.on("error", () => {
      this.removeSocket(socket);
    });

    const client: Client = {
      id: randomUUID(),
      socket,
      projectIds: new Set(),
      connectedAt: Date.now(),
      lastActivityAt: Date.now(),
    };

    this.clients.set(client.id, client);

    socket.on("message", (raw) => {
      this.handleMessage(client, raw.toString());
    });

    socket.on("close", () => {
      this.removeClient(client.id);
    });

    this.send(socket, {
      id: randomUUID(),
      type: "connected",
      timestamp: new Date().toISOString(),
      data: {
        clientId: client.id,
        path: request.url ?? "/",
      },
    });
  }

  private handleMessage(client: Client, raw: string): void {
    client.lastActivityAt = Date.now();

    if (Buffer.byteLength(raw, "utf8") > this.maxPayloadBytes) {
      client.socket.close(1009, "Message too large");
      return;
    }

    let message: {
      type?: string;
      projectId?: string;
    };

    try {
      message = JSON.parse(raw);
    } catch {
      this.send(client.socket, {
        id: randomUUID(),
        type: "error",
        timestamp: new Date().toISOString(),
        data: {
          code: "INVALID_JSON",
          message: "Invalid WebSocket message.",
        },
      });
      return;
    }

    if (message.type === "ping") {
      this.send(client.socket, {
        id: randomUUID(),
        type: "pong",
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (message.type === "subscribe" && message.projectId) {
      this.subscribe(client.id, message.projectId);
      return;
    }

    if (message.type === "unsubscribe" && message.projectId) {
      this.unsubscribe(client.id, message.projectId);
    }
  }

  private send<T>(
    socket: WebSocket,
    event: WebSocketEvent<T>,
  ): boolean {
    if (socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      socket.send(JSON.stringify(event));
      return true;
    } catch {
      return false;
    }
  }

  private getProjectClients(projectId: string): Client[] {
    const ids = this.projectClients.get(projectId);

    if (!ids) {
      return [];
    }

    return [...ids]
      .map((id) => this.clients.get(id))
      .filter((client): client is Client => Boolean(client));
  }

  private removeSocket(socket: WebSocket): void {
    for (const client of this.clients.values()) {
      if (client.socket === socket) {
        this.removeClient(client.id);
        return;
      }
    }
  }

  private removeClient(clientId: string): void {
    const client = this.clients.get(clientId);

    if (!client) {
      return;
    }

    for (const projectId of client.projectIds) {
      this.unsubscribe(clientId, projectId);
    }

    this.clients.delete(clientId);
  }

  private startHeartbeat(): void {
    if (this.heartbeatTimer) {
      return;
    }

    this.heartbeatTimer = setInterval(() => {
      const now = Date.now();

      for (const client of this.clients.values()) {
        if (
          now - client.lastActivityAt >
          this.heartbeatIntervalMs * 3
        ) {
          try {
            client.socket.terminate();
          } catch {
            // Ignore termination errors.
          }

          this.removeClient(client.id);
        }
      }
    }, this.heartbeatIntervalMs);

    this.heartbeatTimer.unref();
  }
}

export const websocketService = new WebSocketService();
