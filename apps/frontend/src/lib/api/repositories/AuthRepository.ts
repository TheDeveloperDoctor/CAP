import type { HttpClient } from '../HttpClient';
import type { LoginRequest, LoginResponse, MeResponse } from '../../../domain/AuthDtos';

export class AuthRepository {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  public login(request: LoginRequest): Promise<LoginResponse> {
    return this.http.post<LoginRequest, LoginResponse>('/auth/login', request);
  }

  public logout(): Promise<void> {
    return this.http.post<Record<string, never>, void>('/auth/logout', {}).then(() => undefined);
  }

  public me(): Promise<MeResponse> {
    return this.http.get<MeResponse>('/auth/me');
  }
}
