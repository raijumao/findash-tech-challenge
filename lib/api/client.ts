const BASE_URL = "https://api.challenges.performativ.com";

function getHeaders(): HeadersInit {
  const apiKey = process.env.PERFORMATIV_API_KEY;
  const candidateId = process.env.PERFORMATIV_CANDIDATE_ID;

  if (!apiKey || !candidateId) {
    throw new Error(
      "Missing PERFORMATIV_API_KEY or PERFORMATIV_CANDIDATE_ID environment variables",
    );
  }

  return {
    "x-api-key": apiKey,
    candidate_id: candidateId,
    "Content-Type": "application/json",
  };
}

export async function performativFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Performativ API error ${response.status}: ${body || response.statusText}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text.trim()) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return JSON.parse(text) as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    // Some Performativ endpoints respond with plain text on success (e.g. PUT /transaction).
    return undefined as T;
  }
}
