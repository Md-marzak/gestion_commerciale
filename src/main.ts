import { NestFactory } from '@nestjs/core';
import * as session from 'express-session';
import * as passport from 'passport';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(
    session({
      secret: 'your-secret-key', // Utilise une clé secrète pour la session
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 24h
        domain: process.env.COOKIE_DOMAIN || 'localhost',
      },
      rolling: true,
    }),
  );
  app.enableCors({
    origin: 'http://localhost:3001', // ou '*' pour tout autoriser, mais déconseillé en prod
    credentials: true, // important pour que les cookies (sessions) soient envoyés
  });

  app.use(passport.initialize());
  app.use(passport.session());

  await app.listen(3000);
}
bootstrap();
