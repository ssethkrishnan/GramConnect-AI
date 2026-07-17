import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { allEntities } from './entities.list';

dotenv.config();

/**
 * Used by the TypeORM CLI only (npm run migration:generate / migration:run).
 * The running Nest app builds its own TypeOrmModule config from
 * src/config/typeorm.config.ts - keep both pointed at allEntities.
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'gramconnect',
  password: process.env.DB_PASSWORD ?? 'gramconnect',
  database: process.env.DB_NAME ?? 'gramconnect_dev',
  entities: allEntities,
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});

export default AppDataSource;
