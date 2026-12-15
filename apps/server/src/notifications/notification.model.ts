import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { User } from '../users/user.model.js';

// Every notice starts as pending and is shown on the site only once an admin approves it.
export enum NotificationStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}

// A notice a member posts for the community from their private zone.
@Table({ tableName: 'notifications', underscored: true })
export class Notification extends Model<InferAttributes<Notification>, InferCreationAttributes<Notification>> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  // Stored as user_id. Deleting the member deletes their notices.
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, onDelete: 'CASCADE' })
  declare userId: number;

  @BelongsTo(() => User, { foreignKey: 'userId', onDelete: 'CASCADE' })
  declare user?: NonAttribute<User>;

  @Column({ type: DataType.STRING(200), allowNull: false })
  declare title: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare body: string;

  // Last day the notice is shown (YYYY-MM-DD, inclusive). Null: shown until removed.
  @Column({ type: DataType.DATEONLY, allowNull: true })
  declare expiresOn: CreationOptional<string | null>;

  @Column({
    type: DataType.ENUM(...Object.values(NotificationStatus)),
    allowNull: false,
    defaultValue: NotificationStatus.Pending,
  })
  declare status: CreationOptional<NotificationStatus>;
}
