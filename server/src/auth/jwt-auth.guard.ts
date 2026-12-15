import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { extractBearer } from './bearer.js';

/** 401 unless a valid token of an existing user is present. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = extractBearer(req);
    const user = token ? await this.auth.resolveToken(token) : null;
    if (!user) throw new UnauthorizedException('Please log in');
    req.user = user;
    return true;
  }
}
