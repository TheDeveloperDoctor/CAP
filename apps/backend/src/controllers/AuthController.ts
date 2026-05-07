import type { NextFunction, Request, Response, CookieOptions } from 'express';
import { z } from 'zod';
import type { AuthService } from '../services/AuthService';
import type { UserRepository } from '../repositories/UserRepository';
import { AuthMiddleware } from '../middleware/AuthMiddleware';
import { ValidationError } from '../errors/ValidationError';
import { UnauthorizedError } from '../errors/UnauthorizedError';

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
});

export interface AuthControllerOptions {
  readonly cookieSecure: boolean;
  readonly cookieDomain: string | undefined;
}

export class AuthController {
  private readonly auth: AuthService;
  private readonly users: UserRepository;
  private readonly options: AuthControllerOptions;

  constructor(auth: AuthService, users: UserRepository, options: AuthControllerOptions) {
    this.auth = auth;
    this.users = users;
    this.options = options;
  }

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid login payload', { issues: parsed.error.flatten() });
      }
      const result = await this.auth.login(parsed.data.email, parsed.data.password);
      res.cookie(AuthMiddleware.cookieName(), result.token, this.cookieOptions(result.ttlSeconds));
      res.status(200).json({ user: { id: result.user.id, email: result.user.email } });
    } catch (err) {
      next(err);
    }
  };

  public logout = (_req: Request, res: Response): void => {
    res.clearCookie(AuthMiddleware.cookieName(), this.cookieOptions(0));
    res.status(204).send();
  };

  public me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) throw new UnauthorizedError();
      const user = await this.users.findById(req.auth.userId);
      if (!user) throw new UnauthorizedError();
      res.status(200).json({ user: { id: user.id, email: user.email } });
    } catch (err) {
      next(err);
    }
  };

  private cookieOptions(ttlSeconds: number): CookieOptions {
    const opts: CookieOptions = {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.options.cookieSecure,
      path: '/',
      maxAge: ttlSeconds * 1000,
    };
    if (this.options.cookieDomain) opts.domain = this.options.cookieDomain;
    return opts;
  }
}
