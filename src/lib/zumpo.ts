import { ZumpoApiError, ZumpoClient, ZumpoConnectionError } from '@zumpo/sdk';

let cachedClient: ZumpoClient | null = null;
let cachedKey: string | undefined;

export function isLiveMode(): boolean {
  return Boolean(process.env.ZUMPO_API_KEY?.trim());
}

export function getZumpoClient(): ZumpoClient | null {
  const apiKey = process.env.ZUMPO_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const baseUrl = process.env.ZUMPO_BASE_URL?.trim() || 'https://api.zumpo.io/v1';
  const cacheSignature = `${apiKey}:${baseUrl}`;
  if (cachedClient && cachedKey === cacheSignature) {
    return cachedClient;
  }

  cachedClient = new ZumpoClient({
    apiKey,
    baseUrl,
    maxRetries: 2,
    timeoutMs: 15_000,
  });
  cachedKey = cacheSignature;
  return cachedClient;
}

export function getDefaultProfileId(): string | undefined {
  return process.env.ZUMPO_PROFILE_ID?.trim() || undefined;
}

export function getCrmAccountId(): string | undefined {
  return process.env.ZUMPO_CRM_ACCOUNT_ID?.trim() || undefined;
}

export function formatZumpoError(error: unknown): {
  status: number;
  message: string;
  code: string;
} {
  if (error instanceof ZumpoApiError) {
    return {
      status: error.status || 502,
      message: error.message || 'Zumpo API request failed.',
      code: error.code || 'zumpo_api_error',
    };
  }
  if (error instanceof ZumpoConnectionError) {
    return {
      status: 503,
      message: error.message || 'Could not reach the Zumpo API.',
      code: 'zumpo_connection_error',
    };
  }
  return {
    status: 500,
    message: error instanceof Error ? error.message : 'Unexpected server error.',
    code: 'internal_error',
  };
}
