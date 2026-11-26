import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ForeignKeyConstraintError, ValidationError, type InferCreationAttributes } from 'sequelize';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventType } from './event-type.model.js';
import { Event } from './event.model.js';

type EventValues = Omit<InferCreationAttributes<Event>, 'id' | 'createdAt' | 'updatedAt'>;

// Every event response includes its type ({ id, name }).
const withType = { include: [{ model: EventType, attributes: ['id', 'name'] }] };

@Injectable()
export class EventsService {
  constructor(@InjectModel(Event) private readonly eventModel: typeof Event) {}

  findAll(): Promise<Event[]> {
    return this.eventModel.findAll({ ...withType, order: [['dateStart', 'ASC']] });
  }

  async findOne(id: number): Promise<Event> {
    const event = await this.eventModel.findByPk(id, withType);
    if (!event) {
      throw new NotFoundException(`Event ${id} not found`);
    }
    return event;
  }

  async create(dto: CreateEventDto): Promise<Event> {
    try {
      // The DTO guarantees the required fields, so the full set is present here.
      const event = await this.eventModel.create(this.toAttributes(dto) as EventValues);
      return await this.findOne(event.id);
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async update(id: number, dto: UpdateEventDto): Promise<Event> {
    const event = await this.findOne(id);
    try {
      await event.update(this.toAttributes(dto));
      return await this.findOne(id);
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async remove(id: number): Promise<void> {
    const event = await this.findOne(id);
    await event.destroy();
  }

  // Trims text, turns blank optional text into null, and parses dates.
  private toAttributes(dto: UpdateEventDto): Partial<EventValues> {
    const text = (value: string | null | undefined) =>
      value === undefined ? undefined : value === null || value.trim() === '' ? null : value.trim();
    const date = (value: string | null | undefined) =>
      value === undefined ? undefined : value === null ? null : new Date(value);

    const attributes: Partial<EventValues> = {
      title: dto.title?.trim(),
      subtitle: text(dto.subtitle),
      typeId: dto.typeId,
      dateStart: dto.dateStart === undefined ? undefined : new Date(dto.dateStart),
      dateEnd: date(dto.dateEnd),
      comments: text(dto.comments),
      location: text(dto.location),
    };
    // Leave out fields the request didn't send, so PATCH only changes what it names.
    return Object.fromEntries(Object.entries(attributes).filter(([, v]) => v !== undefined));
  }

  private mapError(error: unknown): unknown {
    if (error instanceof ForeignKeyConstraintError) {
      return new BadRequestException('typeId does not match an existing event type');
    }
    // Model validation, e.g. dateEnd before dateStart.
    if (error instanceof ValidationError) {
      return new BadRequestException(error.errors.map((e) => e.message));
    }
    return error;
  }
}
