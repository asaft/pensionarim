import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';
import { CreateEventTypeDto } from './dto/create-event-type.dto.js';
import { UpdateEventTypeDto } from './dto/update-event-type.dto.js';
import { EventType } from './event-type.model.js';

@Injectable()
export class EventTypesService {
  constructor(@InjectModel(EventType) private readonly eventTypeModel: typeof EventType) {}

  findAll(): Promise<EventType[]> {
    return this.eventTypeModel.findAll({ order: [['name', 'ASC']] });
  }

  async findOne(id: number): Promise<EventType> {
    const eventType = await this.eventTypeModel.findByPk(id);
    if (!eventType) {
      throw new NotFoundException(`Event type ${id} not found`);
    }
    return eventType;
  }

  async create(dto: CreateEventTypeDto): Promise<EventType> {
    try {
      return await this.eventTypeModel.create({ name: dto.name.trim() });
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async update(id: number, dto: UpdateEventTypeDto): Promise<EventType> {
    const eventType = await this.findOne(id);
    try {
      return await eventType.update(dto.name === undefined ? {} : { name: dto.name.trim() });
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async remove(id: number): Promise<void> {
    const eventType = await this.findOne(id);
    try {
      await eventType.destroy();
    } catch (error) {
      throw this.mapError(error);
    }
  }

  private mapError(error: unknown): unknown {
    if (error instanceof UniqueConstraintError) {
      return new ConflictException('An event type with this name already exists');
    }
    // events.type_id is ON DELETE RESTRICT.
    if (error instanceof ForeignKeyConstraintError) {
      return new ConflictException('This event type is used by existing events and cannot be deleted');
    }
    return error;
  }
}
