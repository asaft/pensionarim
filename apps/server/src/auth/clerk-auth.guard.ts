import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';
import type { Request } from 'express';

export type AuthenticatedRequest = Request & { clerkUserId?: string };

// Checks the Clerk session token the web app sends as `Authorization: Bearer <token>`
// and puts the Clerk user id on the request. Read it with @ClerkUserId().
@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly logger = new Logger(ClerkAuthGuard.name);

  constructor(private readonly config: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined;
    if (!token) {
      throw new UnauthorizedException('Sign in to continue');
    }

    const secretKey = this.config.get<string>('CLERK_SECRET_KEY');
    if (!secretKey) {
      throw new ServiceUnavailableException('Sign-in is not configured on the server');
    }
    // A common mix-up: the publishable key (pk_...) can't verify tokens, so every request would be 401.
    if (!secretKey.startsWith('sk_')) {
      this.logger.error('CLERK_SECRET_KEY must be the secret key (sk_...), not the publishable key (pk_...)');
      throw new ServiceUnavailableException('Sign-in is misconfigured on the server');
    }
    // Origins allowed to have issued the token, e.g. http://localhost:5173. Optional but recommended.
    const authorizedParties = this.config
      .get<string>('CLERK_AUTHORIZED_PARTIES', '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    try {
      const payload = await verifyToken(token, {
        secretKey,
        ...(authorizedParties.length > 0 && { authorizedParties }),
      });
      request.clerkUserId = payload.sub;
      return true;
    } catch (error) {
      // The reason (expired, wrong instance, wrong origin...) goes to the log, not to the client.
      this.logger.warn(`Rejected session token: ${error instanceof Error ? error.message : String(error)}`);
      throw new UnauthorizedException('Invalid or expired session');
    }
  }
}
