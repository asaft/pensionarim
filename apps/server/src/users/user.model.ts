import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';
import { Column, DataType, Model, Table } from 'sequelize-typescript';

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

  // New users are regular users; admins are promoted explicitly.
  @Column({
    type: DataType.ENUM(...Object.values(Role)),
    allowNull: false,
    defaultValue: Role.User,
  })
  declare role: CreationOptional<Role>;
}
