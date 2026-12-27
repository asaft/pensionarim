import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { col, fn, Op, UniqueConstraintError, where } from 'sequelize';
import { ClerkUsersService } from '../auth/clerk-users.service.js';
import { CreateEventDto } from '../events/dto/create-event.dto.js';
import { Event } from '../events/event.model.js';
import { EventsService } from '../events/events.service.js';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto.js';
import { Notification } from '../notifications/notification.model.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Role, User } from '../users/user.model.js';
import { SaveProfileDto } from './dto/save-profile.dto.js';

// The signed-in member's own data, looked up by their Clerk user id.
@Injectable()
export class MeService {
  private readonly logger = new Logger(MeService.name);

  constructor(
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly eventsService: EventsService,
    private readonly notificationsService: NotificationsService,
    private readonly clerkUsersService: ClerkUsersService,
  ) {}

  // 404 means the member signed in but hasn't filled in their details yet.
  async getProfile(clerkId: string): Promise<User> {
    const user = await this.findMember(clerkId);
    if (!user) {
      throw new NotFoundException('Profile not completed yet');
    }
    return user;
  }

  // The member's row. Someone who comes back with a new login (another sign-in method, or a new
  // account) keeps their profile if Clerk verified that the new login owns the profile's email.
  // A phone number or an unverified email is not proof, so those never link.
  private async findMember(clerkId: string): Promise<User | null> {
    const linked = await this.userModel.findOne({ where: { clerkId } });
    if (linked) return linked;

    const emails = await this.clerkUsersService.getVerifiedEmails(clerkId);
    if (emails.length === 0) return null;
    const member = await this.userModel.findOne({
      where: {
        // Profile emails are typed by hand and may be wrong, so admin rights never move this way.
        role: Role.User,
        [Op.and]: [where(fn('lower', col('email')), { [Op.in]: emails })],
      },
    });
    if (!member) return null;
    this.logger.log(`Linking member ${member.id} to a new login`);
    return member.update({ clerkId });
  }

  // Creates the member's profile on first save and updates it afterwards.
  async saveProfile(clerkId: string, dto: SaveProfileDto): Promise<User> {
    const values = { ...dto, email: dto.email?.trim() || null };
    try {
      const user = await this.findMember(clerkId);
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
