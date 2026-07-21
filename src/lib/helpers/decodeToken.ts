type JwtPayload = {
  role?: string;
  user?: {
    role?: string;
  };
  [key: string]: unknown;
};

function normalizeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = base64.length % 4;

  if (padding === 0) {
    return base64;
  }

  return base64 + "=".repeat(4 - padding);
}

function safeDecodePayload(payload: string): JwtPayload | null {
  try {
    const normalized = normalizeBase64Url(payload);
    const decoded = atob(normalized);
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

export function decodeTokenRole(
  accessToken: string | null | undefined,
): string | null {
  if (!accessToken) return null;

  const normalizedToken = accessToken.startsWith("Bearer ")
    ? accessToken.slice(7)
    : accessToken;

  const parts = normalizedToken.split(".");
  if (parts.length < 2) return null;

  const payload = safeDecodePayload(parts[1]);
  if (!payload) return null;

  return payload.role ?? payload.user?.role ?? null;
}
