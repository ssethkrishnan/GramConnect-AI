import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { allEntities } from '../database/entities.list';

export const buildTypeOrmConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: config.get<string>('database.host'),
  port: config.get<number>('database.port'),
  username: config.get<string>('database.username'),
  password: config.get<string>('database.password'),
  database: config.get<string>('database.name'),
  ssl: config.get<boolean>('database.ssl') ? { rejectUnauthorized: false } : false,
  entities: allEntities,
  migrations: ['dist/database/migrations/*.js'],
  migrationsRun: false,
  // Auto-sync is convenient for early local development but must never run
  // against staging/production - migrations are the source of truth there.
  synchronize: config.get<string>('env') === 'development',
  logging: config.get<string>('env') === 'development' ? ['error', 'warn'] : ['error'],
});
