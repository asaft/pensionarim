import { IsEnum } from 'class-validator';
import { NotificationStatus } from '../notification.model.js';

export class UpdateNotificationStatusDto {
  @IsEnum(NotificationStatus)
  status: NotificationStatus;
}
