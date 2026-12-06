import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest } from './clerk-auth.guard.js';

// The signed-in member's Clerk user id. Only use on routes behind ClerkAuthGuard.
export const ClerkUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().clerkUserId!,
);
