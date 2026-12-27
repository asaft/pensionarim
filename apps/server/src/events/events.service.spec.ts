import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { ForeignKeyConstraintError, ValidationError } from 'sequelize';
import { EventType } from './event-type.model.js';
import { Event } from './event.model.js';
import { EventsService } from './events.service.js';

describe('EventsService', () => {
  let service: EventsService;
  const eventModel = { findAll: vi.fn(), findByPk: vi.fn(), create: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [EventsService, { provide: getModelToken(Event), useValue: eventModel }],
    }).compile();
    service = moduleRef.get(EventsService);
  });

  it('creates an event with trimmed text, parsed dates and blank fields as null', async () => {
    eventModel.create.mockResolvedValue({ id: 5 });
    eventModel.findByPk.mockResolvedValue({ id: 5 });

    await service.create({
      title: '  שיעור דף יומי ',
      subtitle: '   ',
      typeId: 2,
      dateStart: '2026-12-01T18:00:00.000Z',
      location: ' בית הכנסת ',
      city: ' ירושלים ',
      street: ' ',
    });

    expect(eventModel.create).toHaveBeenCalledWith({
      title: 'שיעור דף יומי',
      subtitle: null,
      typeId: 2,
      dateStart: new Date('2026-12-01T18:00:00.000Z'),
      location: 'בית הכנסת',
      city: 'ירושלים',
      street: null,
    });
    // Returns the reloaded event, which includes its type.
    expect(eventModel.findByPk).toHaveBeenCalledWith(5, expect.objectContaining({ include: expect.any(Array) }));
  });

  it('filters events by type name', async () => {
    eventModel.findAll.mockResolvedValue([]);

    await service.findAll('טיולים');

    expect(eventModel.findAll).toHaveBeenCalledWith({
      include: [expect.objectContaining({ model: EventType, where: { name: 'טיולים' }, required: true })],
      order: [['dateStart', 'ASC']],
    });
  });

  it('updates only the fields sent, and can clear dateEnd', async () => {
    const event = { id: 1, update: vi.fn().mockResolvedValue(undefined) };
    eventModel.findByPk.mockResolvedValue(event);

    await service.update(1, { dateEnd: null, comments: 'חדש' });

    expect(event.update).toHaveBeenCalledWith({ dateEnd: null, comments: 'חדש' });
  });

  it('rejects an unknown typeId with 400', async () => {
    eventModel.create.mockRejectedValue(new ForeignKeyConstraintError({}));
    await expect(
      service.create({ title: 'x', typeId: 999, dateStart: '2026-12-01T18:00:00.000Z' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns model validation errors as 400', async () => {
    const event = {
      id: 1,
      update: vi
        .fn()
        .mockRejectedValue(
          new ValidationError('Validation error', [
            { message: 'dateEnd must not be before dateStart' } as ValidationError['errors'][number],
          ]),
        ),
    };
    eventModel.findByPk.mockResolvedValue(event);

    await expect(service.update(1, { dateEnd: '2020-01-01T00:00:00.000Z' })).rejects.toMatchObject({
      response: { message: ['dateEnd must not be before dateStart'] },
    });
  });

  it('throws NotFoundException for a missing event', async () => {
    eventModel.findByPk.mockResolvedValue(null);
    await expect(service.findOne(42)).rejects.toBeInstanceOf(NotFoundException);
  });
});
