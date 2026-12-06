import { Sequelize } from 'sequelize-typescript';
import { Notification } from '../notifications/notification.model.js';
import { User } from '../users/user.model.js';
import { EventType } from './event-type.model.js';
import { Event } from './event.model.js';

// Registers the models without connecting; validate() runs in memory.
new Sequelize({ dialect: 'postgres', models: [Event, EventType, User, Notification], logging: false });

const base = { title: 'Daf Yomi', typeId: 1, dateStart: new Date('2026-12-01T18:00:00Z') };

describe('Event model', () => {
  it('maps attributes to snake_case columns', () => {
    const attrs = Event.getAttributes();
    expect(attrs.typeId.field).toBe('type_id');
    expect(attrs.dateStart.field).toBe('date_start');
    expect(attrs.dateEnd.field).toBe('date_end');
    expect(attrs.createdByUserId.field).toBe('created_by_user_id');
    expect(Event.associations.type.target).toBe(EventType);
  });

  it('links an event to the member who added it, and a member to their events', () => {
    expect(Event.associations.createdBy.target).toBe(User);
    expect(Event.associations.createdBy.foreignKey).toBe('createdByUserId');
    expect(User.associations.events.target).toBe(Event);
    expect(User.associations.events.associationType).toBe('HasMany');
  });

  it('accepts an event without an end date', async () => {
    await expect(Event.build(base).validate()).resolves.toBeDefined();
  });

  it('rejects an end date before the start date', async () => {
    const event = Event.build({ ...base, dateEnd: new Date('2026-12-01T17:00:00Z') });
    await expect(event.validate()).rejects.toThrow('dateEnd must not be before dateStart');
  });
});
