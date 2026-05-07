import { Router } from 'express';
import type { GenerationController } from '../controllers/GenerationController';
import type { HealthController } from '../controllers/HealthController';
import type { AuthController } from '../controllers/AuthController';
import type { HistoryController } from '../controllers/HistoryController';
import type { AuthMiddleware } from '../middleware/AuthMiddleware';
import type { RequestHandler } from 'express';

export interface RouteDeps {
  readonly generation: GenerationController;
  readonly health: HealthController;
  readonly auth: AuthController;
  readonly history: HistoryController;
  readonly authMiddleware: AuthMiddleware;
  readonly authLimiter: RequestHandler;
}

export class ApiRoutes {
  public static build(deps: RouteDeps): Router {
    const router = Router();
    const requireAuth = deps.authMiddleware.require();

    router.get('/health', (req, res) => deps.health.health(req, res));

    router.post('/auth/login', deps.authLimiter, deps.auth.login);
    router.post('/auth/logout', deps.auth.logout);
    router.get('/auth/me', requireAuth, deps.auth.me);

    router.post('/api/v1/generate', requireAuth, deps.generation.generate);
    router.get('/api/v1/generations', requireAuth, deps.history.list);
    router.get('/api/v1/generations/:id', requireAuth, deps.history.get);
    router.patch('/api/v1/generations/:id', requireAuth, deps.history.patch);
    router.delete('/api/v1/generations/:id', requireAuth, deps.history.remove);

    return router;
  }
}
