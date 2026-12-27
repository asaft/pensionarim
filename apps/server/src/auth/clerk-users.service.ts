import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClerkClient } from '@clerk/backend';

// Looks up account details in Clerk that the session token doesn't carry.
@Injectable()
export class ClerkUsersService {
  private readonly logger = new Logger(ClerkUsersService.name);

  constructor(private readonly config: ConfigService) {}

  // The account's email addresses that Clerk has verified, in lower case.
  // Empty when Clerk can't be reached, so a member without a profile still gets the empty form.
  async getVerifiedEmails(clerkId: string): Promise<string[]> {
    try {
      const clerk = createClerkClient({ secretKey: this.config.get<string>('CLERK_SECRET_KEY') });
      const { emailAddresses } = await clerk.users.getUser(clerkId);
      return emailAddresses
        .filter((email) => email.verification?.status === 'verified')
        .map((email) => email.emailAddress.toLowerCase());
    } catch (error) {
      this.logger.warn(`Could not read the Clerk account: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }
}
