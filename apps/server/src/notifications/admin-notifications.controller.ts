import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { UpdateNotificationStatusDto } from './dto/update-notification-status.dto.js';
import { Notification } from './notification.model.js';
import { NotificationsService } from './notifications.service.js';

// Moderation for the admin app: lists every notice and approves or rejects it.
// Like the other routes the admin app uses, it has no sign-in check yet.
@Controller('admin/notifications')
export class AdminNotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(): Promise<Notification[]> {
    return this.notificationsService.findAll();
  }

  @Patch(':id/status')
  setStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNotificationStatusDto,
  ): Promise<Notification> {
    return this.notificationsService.setStatus(id, dto.status);
  }
}
