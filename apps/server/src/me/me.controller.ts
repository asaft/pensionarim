import { Body, Controller, Get, Post, Put, UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk-auth.guard.js';
import { ClerkUserId } from '../auth/clerk-user-id.decorator.js';
import { CreateEventDto } from '../events/dto/create-event.dto.js';
import { Event } from '../events/event.model.js';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto.js';
import { Notification } from '../notifications/notification.model.js';
import { User } from '../users/user.model.js';
import { SaveProfileDto } from './dto/save-profile.dto.js';
import { MeService } from './me.service.js';

// The private zone's API. Every route needs a signed-in member.
@Controller('me')
@UseGuards(ClerkAuthGuard)
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get()
  getProfile(@ClerkUserId() clerkId: string): Promise<User> {
    return this.meService.getProfile(clerkId);
  }

  @Put()
  saveProfile(@ClerkUserId() clerkId: string, @Body() dto: SaveProfileDto): Promise<User> {
    return this.meService.saveProfile(clerkId, dto);
  }

  @Get('events')
  getEvents(@ClerkUserId() clerkId: string): Promise<Event[]> {
    return this.meService.getEvents(clerkId);
  }

  @Post('events')
  addEvent(@ClerkUserId() clerkId: string, @Body() dto: CreateEventDto): Promise<Event> {
    return this.meService.addEvent(clerkId, dto);
  }

  @Get('notifications')
  getNotifications(@ClerkUserId() clerkId: string): Promise<Notification[]> {
    return this.meService.getNotifications(clerkId);
  }

  @Post('notifications')
  addNotification(@ClerkUserId() clerkId: string, @Body() dto: CreateNotificationDto): Promise<Notification> {
    return this.meService.addNotification(clerkId, dto);
  }
}
