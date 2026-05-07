import { UnauthorizedError } from '../errors/UnauthorizedError';
import type { User } from '../domain/User';
import type { UserRepository } from '../repositories/UserRepository';
import type { PasswordHasher } from './PasswordHasher';
import type { JwtService } from './JwtService';

export interface LoginResult {
  readonly user: User;
  readonly token: string;
  readonly ttlSeconds: number;
}

export class AuthService {
  private readonly users: UserRepository;
  private readonly hasher: PasswordHasher;
  private readonly jwt: JwtService;

  constructor(users: UserRepository, hasher: PasswordHasher, jwt: JwtService) {
    this.users = users;
    this.hasher = hasher;
    this.jwt = jwt;
  }

  public async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      await this.dummyVerify(); // constant-time: avoid revealing user existence
      throw new UnauthorizedError('Invalid email or password');
    }
    const ok = await this.hasher.verify(user.passwordHash, password);
    if (!ok) throw new UnauthorizedError('Invalid email or password');
    const token = this.jwt.sign({ sub: user.id, email: user.email });
    return {
      user: { id: user.id, email: user.email, createdAt: user.createdAt, updatedAt: user.updatedAt },
      token,
      ttlSeconds: this.jwt.ttl(),
    };
  }

  private async dummyVerify(): Promise<void> {
    await this.hasher.verify(
      '$argon2id$v=19$m=19456,t=2,p=1$YWFhYWFhYWFhYWFhYWFhYQ$Oa3R0L4u8qOZX3w8H1ZCJrZ6Wt2pZpVXkGw0yqZHSog',
      'noop',
    );
  }
}
