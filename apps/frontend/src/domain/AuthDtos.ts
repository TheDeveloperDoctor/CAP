export interface AuthUser {
  readonly id: string;
  readonly email: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface LoginResponse {
  readonly user: AuthUser;
}

export interface MeResponse {
  readonly user: AuthUser;
}
