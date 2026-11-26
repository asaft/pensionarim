import { Sequelize } from 'sequelize-typescript';
import { EventType } from './event-type.model.js';
import { Event } from './event.model.js';

// Registers the models without connecting; validate() runs in memory.
new Sequelize({ dialect: 'postgres', models: [Event, EventType], logging: false });

const base = { title: 'Daf Yomi', typeId: 1, dateStart: new Date('2026-12-01T18:00:00Z') };

describe('Event model', () => {
  it('maps attributes to snake_case columns', () => {
    const attrs = Event.getAttributes();
    expect(attrs.typeId.field).toBe('type_id');
    expect(attrs.dateStart.field).toBe('date_start');
    expect(attrs.dateEnd.field).toBe('date_end');
    expect(Event.associations.type.target).toBe(EventType);
  });

  it('accepts an event without an end date', async () => {
    await expect(Event.build(base).validate()).resolves.toBeDefined();
  });

  it('rejects an end date before the start date', async () => {
    const event = Event.build({ ...base, dateEnd: new Date('2026-12-01T17:00:00Z') });
    await expect(event.validate()).rejects.toThrow('dateEnd must not be before dateStart');
  });
});
