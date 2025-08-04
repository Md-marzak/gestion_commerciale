import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private readonly authService: AuthService) {
    super();
  }

  serializeUser(user: any, done: Function) {
    done(null, user.id); // Sérialisation : on enregistre l'ID de l'utilisateur dans la session
  }

  async deserializeUser(id: number, done: Function) {
    const user = await this.authService.findById(id); // On récupère l'utilisateur avec l'ID
    done(null, user); // Désérialisation : on renvoie l'utilisateur complet
  }
}
