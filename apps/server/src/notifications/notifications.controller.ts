import { Controller, Get, UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard.js';
import { NotificationsService } from './notifications.service.js';

// The community's notices. Members only: they include the author's name.
@Controller('notifications')
@UseGuards(ClerkAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findActive(): Promise<object[]> {
    return this.notificationsService.findActive();
  }
}
