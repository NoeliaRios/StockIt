const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

type HttpMethod = "GET" | "POST";

interface RequestConfig {
  path: string;
  method?: HttpMethod;
  token?: string | null;
  body?: unknown;
}

export async function apiRequest<T>({ path, method = "GET", token, body }: RequestConfig): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (!response.ok) {
    const payload = await safeJson(response);
    const message = (payload as { message?: string | string[] })?.message;
    if (Array.isArray(message)) {
      throw new Error(message.join(", "));
    }

    throw new Error(message ?? `Request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

async function safeJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}