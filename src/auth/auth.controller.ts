import { Controller, Post, Req, Res, UseGuards, Get, Body, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body) {
    const { Nomuser, Prenomuser, email, password, role } = body;
    return this.authService.register(Nomuser, Prenomuser, email, password, role);
  }

  @UseGuards(AuthGuard('local'))
  @Post('login')
  async login(@Req() req, @Res() res) {
    req.login(req.user, (err) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors de la connexion' });
      }
      return res.status(200).json({
        message: 'Connexion réussie',
        user: req.user,
      });
    });
  }
  @Get('profile')
  getProfile(@Req() req) {
    if (!req.isAuthenticated()) {
      return { message: 'Non authentifié' };
    }
    return req.user; // Affiche l'utilisateur authentifié
  }
  @Get('logout')
logout(@Req() req, @Res() res) {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur lors de la déconnexion' });
    }

    req.session.destroy((sessionErr) => {
      if (sessionErr) {
        return res.status(500).json({ message: 'Erreur lors de la destruction de la session' });
      }

      res.clearCookie('connect.sid'); // nom par défaut du cookie de session
      return res.status(200).json({ message: 'Déconnecté avec succès' });
    });
  });
}
// auth.controller.ts
@Get('refresh')
async refreshSession(@Req() req, @Res() res) {
  if (!req.session.user) {
    throw new UnauthorizedException();
  }
  
  // Recrée le cookie de session
  req.session.regenerate(err => {
    if (err) throw new InternalServerErrorException();
    
    req.session.save(() => {
      res.status(204).send();
    });
  });
}
  
}
