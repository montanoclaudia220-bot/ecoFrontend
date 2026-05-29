export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const TOKEN_KEY = 'ecoruta_token';
const USER_KEY = 'ecoruta_user';

type ApiErrorBody = {
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

export class HttpError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function readError(res: Response) {
  const text = await res.text();
  if (!text) return `HTTP ${res.status}`;

  try {
    const body = JSON.parse(text) as ApiErrorBody;
    if (Array.isArray(body.message)) return body.message.join(', ');
    return body.message || body.error || text;
  } catch {
    return text;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getStoredUser<T>() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as T) : null;
}

export function setStoredUser<T>(user: T) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function http<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearStoredSession();
    window.dispatchEvent(new Event('ecoruta:unauthorized'));
    throw new HttpError('Sesion expirada o credenciales invalidas.', 401);
  }

  if (!res.ok) {
    throw new HttpError(await readError(res), res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
