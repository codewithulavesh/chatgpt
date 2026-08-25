const WS_BASE = (() => {
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = window.location.hostname;
  const isDev = window.location.port === "5173";
  const port = isDev ? "3000" : window.location.port;
  return `${proto}//${host}:${port}`;
})();

export type WSMessageType =
  | "agent:start"
  | "agent:step"
  | "agent:log"
  | "agent:done"
  | "agent:error"
  | "generation:progress"
  | "generation:complete"
  | "generation:failed"
  | "preview:ready"
  | "preview:reload"
  | "preview:error"
  | "file:changed"
  | "ping"
  | "pong";

export interface WSMessage {
  type: WSMessageType;
  projectId?: string;
  generationId?: string;
  payload?: any;
  timestamp?: string;
}

type MessageHandler = (msg: WSMessage) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private handlers: Map<WSMessageType | "*", Set<MessageHandler>> = new Map();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private url: string = "";
  private shouldReconnect = false;

  connect(projectId: string) {
    this.disconnect();
    this.shouldReconnect = true;
    const token = localStorage.getItem("token") || "dev-token";
    this.url = `${WS_BASE}/ws?projectId=${projectId}&token=${token}`;
    this._open();
  }

  private _open() {
    try {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => {
        console.log("[WS] Connected");
        this._emit({ type: "ping" });
        this.pingInterval = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            this._emit({ type: "ping" });
          }
        }, 25_000);
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data);
          this._dispatch(msg);
        } catch {
          // non-JSON frame
        }
      };

      this.ws.onerror = (err) => {
        console.warn("[WS] Error:", err);
      };

      this.ws.onclose = () => {
        console.log("[WS] Closed");
        this._clearPing();
        if (this.shouldReconnect) {
          this.reconnectTimer = setTimeout(() => this._open(), 3000);
        }
      };
    } catch (err) {
      console.warn("[WS] Failed to open connection:", err);
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    this._clearPing();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  private _clearPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private _emit(msg: WSMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private _dispatch(msg: WSMessage) {
    const exactHandlers = this.handlers.get(msg.type);
    if (exactHandlers) exactHandlers.forEach((h) => h(msg));
    const wildcard = this.handlers.get("*");
    if (wildcard) wildcard.forEach((h) => h(msg));
  }

  on(type: WSMessageType | "*", handler: MessageHandler): () => void {
    if (!this.handlers.has(type)) this.handlers.set(type, new Set());
    this.handlers.get(type)!.add(handler);
    return () => this.handlers.get(type)?.delete(handler);
  }

  isConnected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const wsClient = new WebSocketClient();
export default wsClient;
