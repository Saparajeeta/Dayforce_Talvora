import type { components } from './generated/schema';
export type Application = components['schemas']['Application'];
export type Citation = components['schemas']['Citation'];
export type Config = {
  job: { title: string; version: number; notice: string };
  model: {
    configured: boolean;
    model: string;
    revision?: string;
    prompt_version?: string;
    terms_reviewed?: boolean;
    notice?: string;
  };
  warnings: string[];
};
export type Events = {
  audit: {
    id: string;
    action: string;
    actor: string;
    created_at: string;
    details: Record<string, unknown>;
  }[];
  operations: {
    id: string;
    task: string;
    status: string;
    created_at: string;
    details: Record<string, unknown>;
  }[];
};
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public correlationId?: string,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch('/api/v1/challenge' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers:
      body === undefined
        ? {}
        : { 'Content-Type': 'application/json', 'X-Talvora-Prototype': 'synthetic-only' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok)
    throw new ApiError(
      data.code ?? 'REQUEST_FAILED',
      data.detail ?? 'Request failed.',
      data.correlation_id,
    );
  return data as T;
}
