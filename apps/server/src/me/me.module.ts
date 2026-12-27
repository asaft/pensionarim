import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard.js';
import { ClerkUsersService } from '../auth/clerk-users.service.js';
import { EventsModule } from '../events/events.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { User } from '../users/user.model.js';
import { MeController } from './me.controller.js';
import { MeService } from './me.service.js';

@Module({
  imports: [SequelizeModule.forFeature([User]), EventsModule, NotificationsModule],
  controllers: [MeController],
  providers: [MeService, ClerkAuthGuard, ClerkUsersService],
})
export class MeModule {}
