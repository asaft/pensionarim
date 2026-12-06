import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
// Type-only import for the declared field; the decorator below loads Event lazily, so the
// circular import between the two models is safe.
import { Event } from '../events/event.model.js';
import { Notification } from '../notifications/notification.model.js';

export enum Gender {
  Male = 'male',
  Female = 'female',
}

export enum Role {
  User = 'user',
  Admin = 'admin',
}

@Table({ tableName: 'users', underscored: true })
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare firstName: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare lastName: string;

  @Column({ type: DataType.ENUM(...Object.values(Gender)), allowNull: false })
  declare gender: Gender;

  // Date only (YYYY-MM-DD), no time or time zone.
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare birthDate: string;

  @Column({ type: DataType.STRING(20), allowNull: false, unique: true })
  declare phoneNumber: string;

  // Optional: existing users have none. Unique when set (Postgres allows many NULLs).
  @Column({ type: DataType.STRING(255), allowNull: true, unique: true, validate: { isEmail: true } })
  declare email: CreationOptional<string | null>;

  // The Clerk user id (user_...). Set when a member signs in and saves their profile.
  @Column({ type: DataType.STRING(64), allowNull: true, unique: true })
  declare clerkId: CreationOptional<string | null>;

  // New users are regular users; admins are promoted explicitly.
  @Column({
    type: DataType.ENUM(...Object.values(Role)),
    allowNull: false,
    defaultValue: Role.User,
  })
  declare role: CreationOptional<Role>;

  // Events this member added from their private zone (events.created_by_user_id).
  @HasMany(() => Event, { foreignKey: 'createdByUserId', onDelete: 'SET NULL' })
  declare events?: NonAttribute<Event[]>;

  // Community notices this member posted (notifications.user_id).
  @HasMany(() => Notification, { foreignKey: 'userId', onDelete: 'CASCADE' })
  declare notifications?: NonAttribute<Notification[]>;
}
