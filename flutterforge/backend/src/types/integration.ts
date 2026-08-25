export interface IntegrationStatus {
  service: string;
  available: boolean;
  message?: string;
  timestamp: string;
}

export interface ShutdownController {
  shutdown(signal: string): Promise<void>;
}
