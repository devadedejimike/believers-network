import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '@prisma/client';
import { AuthService } from './auth.service';

/** Request after the guard has verified the access token. */
export interface AuthenticatedRequest extends Request {
  authUser: User;
}

/**
 * Requires a valid access token in the Authorization header. The member record is loaded on every
 * request, so suspending an account takes effect immediately.
 */
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization ?? '';
    const match = /^Bearer\s+(.+)$/i.exec(header);
    if (!match) {
      throw new UnauthorizedException('Please sign in to continue.');
    }
    request.authUser = await this.authService.authenticateAccessToken(match[1]);
    return true;
  }
}
