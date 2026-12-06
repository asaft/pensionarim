import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
import { DataTypes, type ModelAttributeColumnOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { EventType } from '../events/event-type.model.js';
import { Event } from '../events/event.model.js';
import { Notification } from '../notifications/notification.model.js';
import { User } from '../users/user.model.js';

// Runs every migration's up() against a fake queryInterface and checks the resulting
// columns against the models, so a model change without a migration fails this test.
const require = createRequire(import.meta.url);
const migrationsDir = new URL('../../migrations/', import.meta.url);

type ColumnDef = { type: unknown; allowNull?: boolean; unique?: boolean; defaultValue?: unknown };
const tables: Record<string, Record<string, ColumnDef>> = {};

const queryInterface = {
  createTable: (name: string, columns: Record<string, ColumnDef>) => {
    tables[name] = columns;
  },
  addColumn: (table: string, name: string, column: ColumnDef) => {
    tables[table][name] = column;
  },
  addIndex: () => undefined,
  sequelize: { query: () => undefined },
};

new Sequelize({ dialect: 'postgres', models: [User, Event, EventType, Notification], logging: false });

beforeAll(async () => {
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.cjs')).sort();
  for (const file of files) {
    const migration = require(new URL(file, migrationsDir).pathname) as {
      up: (qi: unknown, s: unknown) => Promise<void>;
    };
    await migration.up(queryInterface, DataTypes);
  }
});

// Compare type names (STRING, DATE, ...) and their length/values, not dialect SQL.
const typeKey = (type: unknown) => {
  const t = (typeof type === 'function' ? new (type as new () => object)() : type) as {
    key: string;
    options?: { length?: number };
    values?: string[];
  };
  return [t.key, t.options?.length, t.values?.join('|')].filter(Boolean).join(':');
};

const modelAttributes = (model: { getAttributes(): object }) =>
  Object.values(model.getAttributes()) as (ModelAttributeColumnOptions & { field: string })[];

describe.each([
  ['users', modelAttributes(User)],
  ['events_type', modelAttributes(EventType)],
  ['events', modelAttributes(Event)],
  ['notifications', modelAttributes(Notification)],
])('migration for %s', (tableName, attributes) => {
  it('matches the model columns', () => {
    const migrated = tables[tableName];
    expect(migrated, `no migration creates ${tableName}`).toBeDefined();

    expect(Object.keys(migrated).sort()).toEqual(attributes.map((a) => a.field).sort());

    for (const attr of attributes) {
      const column = migrated[attr.field];
      expect(typeKey(column.type), `${attr.field} type`).toBe(typeKey(attr.type));
      expect(column.allowNull ?? true, `${attr.field} allowNull`).toBe(attr.allowNull ?? true);
      expect(Boolean(column.unique), `${attr.field} unique`).toBe(Boolean(attr.unique));
      expect(column.defaultValue, `${attr.field} defaultValue`).toEqual(attr.defaultValue);
    }
  });
});
