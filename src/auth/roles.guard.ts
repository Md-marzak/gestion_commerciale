import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Récupérer les rôles requis depuis les métadonnées
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    // Si aucun rôle requis, accès autorisé
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 2. Récupérer la session depuis la requête
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.session?.user;

    // 3. Vérifications de sécurité
    if (!user) {
      throw new UnauthorizedException('Session invalide - Authentification requise');
    }

    if (!user.role) {
      throw new ForbiddenException('Rôle utilisateur non défini');
    }

    // 4. Vérifier si le rôle utilisateur est autorisé
    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException(`Accès réservé aux rôles: ${requiredRoles.join(', ')}`);
    }

    return true;
  }
}