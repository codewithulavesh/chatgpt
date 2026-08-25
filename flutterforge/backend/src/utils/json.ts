export function safeJsonParse<T>(
  value: string,
): T | undefined {
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

export function safeJsonStringify(
  value: unknown,
): string {
  try {
    return JSON.stringify(value);
  } catch {
    return JSON.stringify({
      error: "serialization_failed",
    });
  }
}
