import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_NAME', 'pensionerim'),
        autoLoadModels: true,
        // Creates and alters tables from the models. Development only; use migrations in production.
        synchronize: config.get('DB_SYNC') === 'true',
        logging: config.get('DB_LOGGING') === 'true' ? console.log : false,
      }),
    }),
  ],
})
export class DatabaseModule {}
