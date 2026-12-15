import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { extractBearer } from './bearer.js';

/** Attaches request.user when a valid token is present; never blocks. */
@Injectable()
export class OptionalJwtGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = extractBearer(req);
    const user = token ? await this.auth.resolveToken(token) : null;
    if (user) req.user = user;
    return true;
  }
}
