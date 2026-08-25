export interface FlutterDevice {
  id: string;
  name: string;
  platform: string;
  category: string | null;
  isEmulator: boolean;
}

export interface FlutterCommandResult {
  command: string;
  args: string[];
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
}
