import type { NextFunction, Request, Response } from 'express';
import type { JwtService } from '../services/JwtService';
import { UnauthorizedError } from '../errors/UnauthorizedError';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: { userId: string; email: string };
  }
}

const COOKIE_NAME = 'cap_session';
const HEADER_PREFIX = 'Bearer ';

export class AuthMiddleware {
  private readonly jwt: JwtService;

  constructor(jwt: JwtService) {
    this.jwt = jwt;
  }

  public require() {
    return (req: Request, _res: Response, next: NextFunction): void => {
      try {
        const token = AuthMiddleware.extractToken(req);
        if (!token) throw new UnauthorizedError('Authentication required');
        const claims = this.jwt.verify(token);
        req.auth = { userId: claims.sub, email: claims.email };
        next();
      } catch (err) {
        next(err);
      }
    };
  }

  public static cookieName(): string {
    return COOKIE_NAME;
  }

  private static extractToken(req: Request): string | null {
    const cookieToken = (req.cookies as Record<string, unknown> | undefined)?.[COOKIE_NAME];
    if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;
    const header = req.header('authorization');
    if (header?.startsWith(HEADER_PREFIX)) return header.slice(HEADER_PREFIX.length);
    return null;
  }
}
