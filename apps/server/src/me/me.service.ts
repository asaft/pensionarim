import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UniqueConstraintError } from 'sequelize';
import { CreateEventDto } from '../events/dto/create-event.dto.js';
import { Event } from '../events/event.model.js';
import { EventsService } from '../events/events.service.js';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto.js';
import { Notification } from '../notifications/notification.model.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { User } from '../users/user.model.js';
import { SaveProfileDto } from './dto/save-profile.dto.js';

// The signed-in member's own data, looked up by their Clerk user id.
@Injectable()
export class MeService {
  constructor(
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly eventsService: EventsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // 404 means the member signed in but hasn't filled in their details yet.
  async getProfile(clerkId: string): Promise<User> {
    const user = await this.userModel.findOne({ where: { clerkId } });
    if (!user) {
      throw new NotFoundException('Profile not completed yet');
    }
    return user;
  }

  // Creates the member's profile on first save and updates it afterwards.
  async saveProfile(clerkId: string, dto: SaveProfileDto): Promise<User> {
    const values = { ...dto, email: dto.email?.trim() || null };
    try {
      const user = await this.userModel.findOne({ where: { clerkId } });
      return user ? await user.update(values) : await this.userModel.create({ ...values, clerkId });
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        const field = Object.keys(error.fields ?? {}).some((f) => f.includes('email'))
          ? 'email'
          : 'phone number';
        throw new ConflictException(`Another member already uses this ${field}`);
      }
      throw error;
    }
  }

  async getEvents(clerkId: string): Promise<Event[]> {
    const user = await this.getProfile(clerkId);
    return this.eventsService.findByCreator(user.id);
  }

  // Members need a saved profile before adding events, so every event has an owner.
  async addEvent(clerkId: string, dto: CreateEventDto): Promise<Event> {
    const user = await this.getProfile(clerkId);
    return this.eventsService.create(dto, user.id);
  }

  async getNotifications(clerkId: string): Promise<Notification[]> {
    const user = await this.getProfile(clerkId);
    return this.notificationsService.findByUser(user.id);
  }

  // Like events, posting a notice needs a saved profile so it has an author.
  async addNotification(clerkId: string, dto: CreateNotificationDto): Promise<Notification> {
    const user = await this.getProfile(clerkId);
    return this.notificationsService.create(dto, user.id);
  }
}
