import rateLimit, { type RateLimitRequestHandler } from 'express-rate-limit';

export class RateLimiter {
  public static build(windowMs: number, max: number): RateLimitRequestHandler {
    return rateLimit({
      windowMs,
      max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: {
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Slow down and retry.' },
      },
    });
  }
}
