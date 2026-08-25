export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
  requestId: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  requestId: string;
}

export interface ApiFailure {
  success: false;
  error: ApiError;
}

export type ApiResponse<T> =
  | ApiSuccess<T>
  | ApiFailure;
