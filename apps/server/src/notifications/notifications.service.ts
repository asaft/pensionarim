import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { User } from '../users/user.model.js';
import { CreateNotificationDto } from './dto/create-notification.dto.js';
import { Notification } from './notification.model.js';

// Today's date in Israel (YYYY-MM-DD), so a notice expiring "today" stays up until midnight there.
export const todayInIsrael = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now);

// Only the author's first name and last initial are shown to other members.
const withAuthor = { include: [{ model: User, attributes: ['id', 'firstName', 'lastName'] }] };

@Injectable()
export class NotificationsService {
  constructor(@InjectModel(Notification) private readonly notificationModel: typeof Notification) {}

  // Notices that haven't expired, newest first, with their author.
  async findActive(): Promise<object[]> {
    const notices = await this.notificationModel.findAll({
      ...withAuthor,
      where: { [Op.or]: [{ expiresOn: null }, { expiresOn: { [Op.gte]: todayInIsrael() } }] },
      order: [['createdAt', 'DESC']],
    });
    return notices.map((notice) => {
      const { user, ...rest } = notice.toJSON() as Notification & { user?: User };
      return {
        ...rest,
        author: user ? `${user.firstName} ${user.lastName.charAt(0)}.` : null,
      };
    });
  }

  // All of a member's notices, including expired ones, newest first.
  findByUser(userId: number): Promise<Notification[]> {
    return this.notificationModel.findAll({ where: { userId }, order: [['createdAt', 'DESC']] });
  }

  create(dto: CreateNotificationDto, userId: number): Promise<Notification> {
    const expiresOn = dto.expiresOn || null;
    if (expiresOn && expiresOn < todayInIsrael()) {
      throw new BadRequestException('expiresOn must not be in the past');
    }
    return this.notificationModel.create({
      userId,
      title: dto.title.trim(),
      body: dto.body.trim(),
      expiresOn,
    });
  }
}
