import { ServiceUnavailableException, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { ClerkAuthGuard } from './clerk-auth.guard.js';

// A plain stub rather than vi.fn(): this Vitest version reports an error thrown by a vi.fn()
// mock as a test failure even when the code under test catches it.
const clerk = vi.hoisted(() => ({
  calls: [] as unknown[][],
  result: (): Promise<{ sub: string }> => Promise.resolve({ sub: 'user_1' }),
}));
vi.mock('@clerk/backend', () => ({
  verifyToken: (...args: unknown[]) => {
    clerk.calls.push(args);
    return clerk.result();
  },
}));

const contextFor = (request: object) =>
  ({ switchToHttp: () => ({ getRequest: () => request }) }) as unknown as ExecutionContext;

const guardWith = (env: Record<string, string>) =>
  new ClerkAuthGuard({ get: (key: string, fallback?: string) => env[key] ?? fallback } as ConfigService);

describe('ClerkAuthGuard', () => {
  beforeEach(() => {
    clerk.calls = [];
    clerk.result = () => Promise.resolve({ sub: 'user_1' });
  });

  it('rejects a request without a token', async () => {
    const guard = guardWith({ CLERK_SECRET_KEY: 'sk_test_x' });
    await expect(guard.canActivate(contextFor({ headers: {} }))).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('refuses a publishable key in CLERK_SECRET_KEY', async () => {
    const guard = guardWith({ CLERK_SECRET_KEY: 'pk_test_x' });
    const request = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(contextFor(request))).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(clerk.calls).toEqual([]);
  });

  it('puts the Clerk user id on the request for a valid token', async () => {
    const guard = guardWith({ CLERK_SECRET_KEY: 'sk_test_x', CLERK_AUTHORIZED_PARTIES: 'http://localhost:5173' });
    const request: { headers: object; clerkUserId?: string } = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);
    expect(request.clerkUserId).toBe('user_1');
    expect(clerk.calls).toEqual([
      ['token', { secretKey: 'sk_test_x', authorizedParties: ['http://localhost:5173'] }],
    ]);
  });

  it('rejects a token that fails verification', async () => {
    clerk.result = () => Promise.reject(new Error('expired'));
    const guard = guardWith({ CLERK_SECRET_KEY: 'sk_test_x' });
    const request = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(contextFor(request))).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
