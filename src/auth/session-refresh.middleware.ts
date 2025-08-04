// session-refresh.middleware.ts
import { Injectable, MiddlewareConsumer, NestMiddleware, NestModule } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SessionRefreshMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.session && !req.session.isNew) {
      req.session.touch(); // Rafraîchit la session
    }
    next();
  }
}

// Dans AppModule
