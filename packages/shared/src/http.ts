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

/**
 * Optional language of server texts. An object, with `signal`, so that functions
 * taking it can still be passed straight to TanStack as queryFn: the query
 * context has no `lang`, and no `params` are sent.
 */
export type LangOptions = { lang?: "en" | "ru"; signal?: AbortSignal };

/** Spread into a request: adds `params` only when a language is given. */
export const langParams = (options?: LangOptions) =>
  options?.lang ? { params: { lang: options.lang } } : {};
