import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LocalStrategy } from './strategies/local.strategy';
import { SessionSerializer } from 'src/auth/session.serializer';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // Chemin à adapter selon ton projet
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    PassportModule.register({ session: true }),
    UsersModule,
    DatabaseModule,
  ],
  providers: [
    AuthService,
    LocalStrategy,
    SessionSerializer
  ],
  controllers: [AuthController],
})
export class AuthModule {}
