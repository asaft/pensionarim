import type { CreationOptional, InferAttributes, InferCreationAttributes } from 'sequelize';
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'events_type', underscored: true })
export class EventType extends Model<InferAttributes<EventType>, InferCreationAttributes<EventType>> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  @Column({ type: DataType.STRING(100), allowNull: false, unique: true })
  declare name: string;
}
