import { http } from './http';
import type { AuthUser } from './types';

export type LoginDto = {
  correo: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
};

export type MeResponse = {
  message: string;
  user: AuthUser;
};

export const authApi = {
  login: (dto: LoginDto) =>
    http<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  me: () => http<MeResponse>('/auth/me'),
};
