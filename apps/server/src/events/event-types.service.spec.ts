import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { ForeignKeyConstraintError, UniqueConstraintError } from 'sequelize';
import { EventType } from './event-type.model.js';
import { EventTypesService } from './event-types.service.js';

describe('EventTypesService', () => {
  let service: EventTypesService;
  const eventTypeModel = { findAll: vi.fn(), findByPk: vi.fn(), create: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [EventTypesService, { provide: getModelToken(EventType), useValue: eventTypeModel }],
    }).compile();
    service = moduleRef.get(EventTypesService);
  });

  it('lists event types by name', async () => {
    eventTypeModel.findAll.mockResolvedValue([]);
    await service.findAll();
    expect(eventTypeModel.findAll).toHaveBeenCalledWith({ order: [['name', 'ASC']] });
  });

  it('trims the name', async () => {
    eventTypeModel.create.mockResolvedValue({ id: 1, name: 'טיול' });
    await service.create({ name: '  טיול  ' });
    expect(eventTypeModel.create).toHaveBeenCalledWith({ name: 'טיול' });
  });

  it('throws ConflictException on duplicate name', async () => {
    eventTypeModel.create.mockRejectedValue(new UniqueConstraintError({}));
    await expect(service.create({ name: 'טיול' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException for a missing type', async () => {
    eventTypeModel.findByPk.mockResolvedValue(null);
    await expect(service.update(99, { name: 'x' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('refuses to delete a type that events use', async () => {
    const eventType = { destroy: vi.fn().mockRejectedValue(new ForeignKeyConstraintError({})) };
    eventTypeModel.findByPk.mockResolvedValue(eventType);
    await expect(service.remove(1)).rejects.toThrow('used by existing events');
  });

  it('deletes an unused type', async () => {
    const eventType = { destroy: vi.fn().mockResolvedValue(undefined) };
    eventTypeModel.findByPk.mockResolvedValue(eventType);
    await service.remove(1);
    expect(eventType.destroy).toHaveBeenCalled();
  });
});
