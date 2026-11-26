import type { CreationOptional, InferAttributes, InferCreationAttributes, NonAttribute } from 'sequelize';
import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { EventType } from './event-type.model.js';

@Table({
  tableName: 'events',
  underscored: true,
  validate: {
    endNotBeforeStart(this: Event) {
      if (this.dateEnd && this.dateStart && this.dateEnd < this.dateStart) {
        throw new Error('dateEnd must not be before dateStart');
      }
    },
  },
})
export class Event extends Model<InferAttributes<Event>, InferCreationAttributes<Event>> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  @Column({ type: DataType.STRING(200), allowNull: false })
  declare title: string;

  @Column({ type: DataType.STRING(300), allowNull: true })
  declare subtitle: CreationOptional<string | null>;

  // Stored as the type_id column, referencing events_type.id.
  @ForeignKey(() => EventType)
  @Column({ type: DataType.INTEGER, allowNull: false, onDelete: 'RESTRICT' })
  declare typeId: number;

  @BelongsTo(() => EventType, { foreignKey: 'typeId', onDelete: 'RESTRICT' })
  declare type?: NonAttribute<EventType>;

  // Timestamps with time zone.
  @Column({ type: DataType.DATE, allowNull: false })
  declare dateStart: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare dateEnd: CreationOptional<Date | null>;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare comments: CreationOptional<string | null>;

  @Column({ type: DataType.STRING(300), allowNull: true })
  declare location: CreationOptional<string | null>;
}
