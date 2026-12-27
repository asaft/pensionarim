import type { ConfigService } from '@nestjs/config';
import { createClerkClient } from '@clerk/backend';
import { ClerkUsersService } from './clerk-users.service.js';

vi.mock('@clerk/backend', () => ({ createClerkClient: vi.fn() }));

describe('ClerkUsersService', () => {
  const getUser = vi.fn();
  const service = new ClerkUsersService({ get: () => 'sk_test_x' } as unknown as ConfigService);

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(createClerkClient).mockReturnValue({ users: { getUser } } as never);
  });

  it('returns only verified emails', async () => {
    getUser.mockResolvedValue({
      emailAddresses: [
        { emailAddress: 'Rivka@Example.com', verification: { status: 'verified' } },
        { emailAddress: 'other@example.com', verification: { status: 'unverified' } },
        { emailAddress: 'none@example.com', verification: null },
      ],
    });
    expect(await service.getVerifiedEmails('user_1')).toEqual(['rivka@example.com']);
  });

  it('returns nothing when Clerk fails', async () => {
    getUser.mockRejectedValue(new Error('down'));
    expect(await service.getVerifiedEmails('user_1')).toEqual([]);
  });
});
