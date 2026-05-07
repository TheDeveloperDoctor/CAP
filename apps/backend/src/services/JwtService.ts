import jwt, { type JwtPayload } from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/UnauthorizedError';

export interface JwtClaims extends JwtPayload {
  sub: string;
  email: string;
}

export class JwtService {
  private readonly secret: string;
  private readonly ttlSeconds: number;

  constructor(secret: string, ttlSeconds: number) {
    this.secret = secret;
    this.ttlSeconds = ttlSeconds;
  }

  public sign(claims: { sub: string; email: string }): string {
    return jwt.sign(claims, this.secret, { expiresIn: this.ttlSeconds, algorithm: 'HS256' });
  }

  public verify(token: string): JwtClaims {
    try {
      const decoded = jwt.verify(token, this.secret, { algorithms: ['HS256'] });
      if (typeof decoded === 'string' || !decoded.sub || typeof decoded.sub !== 'string') {
        throw new UnauthorizedError('Invalid token');
      }
      const email = (decoded as JwtPayload & { email?: unknown }).email;
      if (typeof email !== 'string') throw new UnauthorizedError('Invalid token');
      return { ...(decoded as JwtPayload), sub: decoded.sub, email };
    } catch (err) {
      if (err instanceof UnauthorizedError) throw err;
      throw new UnauthorizedError('Invalid or expired token');
    }
  }

  public ttl(): number {
    return this.ttlSeconds;
  }
}
