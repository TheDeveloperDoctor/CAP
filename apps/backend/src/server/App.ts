import express, { type Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import type { EnvConfig } from '../config/Environment';
import { CorrelationId } from '../middleware/CorrelationId';
import { RequestLogger } from '../middleware/RequestLogger';
import { RateLimiter } from '../middleware/RateLimiter';
import { ErrorHandler } from '../middleware/ErrorHandler';
import { AuthMiddleware } from '../middleware/AuthMiddleware';
import { ApiRoutes } from '../routes/ApiRoutes';
import { GenerationController } from '../controllers/GenerationController';
import { HealthController } from '../controllers/HealthController';
import { AuthController } from '../controllers/AuthController';
import { HistoryController } from '../controllers/HistoryController';
import { Validator } from '../services/Validator';
import { GenerationService } from '../services/GenerationService';
import { PromptBuilder } from '../services/PromptBuilder';
import { LlmClientFactory } from '../services/LlmClientFactory';
import { PasswordHasher } from '../services/PasswordHasher';
import { JwtService } from '../services/JwtService';
import { AuthService } from '../services/AuthService';
import { HistoryService } from '../services/HistoryService';
import { Database } from '../db/Database';
import { UserRepository } from '../repositories/UserRepository';
import { GenerationRepository } from '../repositories/GenerationRepository';

export class App {
  private readonly app: Application;

  constructor(env: EnvConfig) {
    this.app = express();
    this.configure(env);
    this.mountRoutes(env);
    this.mountErrorHandlers();
  }

  public instance(): Application {
    return this.app;
  }

  private configure(env: EnvConfig): void {
    this.app.disable('x-powered-by');
    this.app.set('trust proxy', 1);
    this.app.use(helmet());
    this.app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
    this.app.use(express.json({ limit: '64kb' }));
    this.app.use(cookieParser());
    this.app.use(CorrelationId.middleware());
    this.app.use(RequestLogger.middleware());
  }

  private mountRoutes(env: EnvConfig): void {
    const db = Database.get(env.DATABASE_PATH).db();
    const userRepo = new UserRepository(db);
    const genRepo = new GenerationRepository(db);

    const llm = LlmClientFactory.build(env);
    const generationService = new GenerationService(
      new PromptBuilder(),
      llm,
      env.LLM_PROVIDER,
      genRepo,
    );
    const generationController = new GenerationController(new Validator(), generationService);

    const jwt = new JwtService(env.JWT_SECRET, env.JWT_TTL_SECONDS);
    const hasher = new PasswordHasher();
    const authService = new AuthService(userRepo, hasher, jwt);
    const authController = new AuthController(authService, userRepo, {
      cookieSecure: env.COOKIE_SECURE,
      cookieDomain: env.COOKIE_DOMAIN ?? undefined,
    });
    const authMiddleware = new AuthMiddleware(jwt);

    const historyController = new HistoryController(new HistoryService(genRepo));

    const apiLimiter = RateLimiter.build(env.RATE_LIMIT_WINDOW_MS, env.RATE_LIMIT_MAX);
    const authLimiter = RateLimiter.build(env.AUTH_RATE_LIMIT_WINDOW_MS, env.AUTH_RATE_LIMIT_MAX);

    this.app.use('/api/v1', apiLimiter);
    this.app.use(
      ApiRoutes.build({
        generation: generationController,
        health: new HealthController(),
        auth: authController,
        history: historyController,
        authMiddleware,
        authLimiter,
      }),
    );
  }

  private mountErrorHandlers(): void {
    this.app.use(ErrorHandler.notFound());
    this.app.use(ErrorHandler.handler());
  }
}
