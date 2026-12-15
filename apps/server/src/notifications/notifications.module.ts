import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard.js';
import { AdminNotificationsController } from './admin-notifications.controller.js';
import { Notification } from './notification.model.js';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [SequelizeModule.forFeature([Notification])],
  controllers: [NotificationsController, AdminNotificationsController],
  providers: [NotificationsService, ClerkAuthGuard],
  exports: [NotificationsService],
})
export class NotificationsModule {}
