// Transport contract implemented by each app. Shared code never inspects errors:
// an implementation rejects with its own error type and resolves with the
// response body.
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export type HttpRequest = {
  method: HttpMethod;
  path: string;
  params?: QueryParams;
  body?: unknown;
  headers?: Record<string, string>;
};

export type HttpClient = {
  request<T>(request: HttpRequest): Promise<T>;
};
