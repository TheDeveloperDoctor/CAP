export interface User {
  readonly id: string;
  readonly email: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface UserWithCredentials extends User {
  readonly passwordHash: string;
}
