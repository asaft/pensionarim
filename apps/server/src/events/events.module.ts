import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { EventType } from './event-type.model.js';
import { Event } from './event.model.js';
import { EventTypesController } from './event-types.controller.js';
import { EventTypesService } from './event-types.service.js';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';

@Module({
  imports: [SequelizeModule.forFeature([Event, EventType])],
  controllers: [EventTypesController, EventsController],
  providers: [EventTypesService, EventsService],
  exports: [SequelizeModule, EventTypesService, EventsService],
})
export class EventsModule {}
