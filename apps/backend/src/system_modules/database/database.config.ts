import { DataSource } from 'typeorm';
import { ConfigService } from '../config/config.service';

export function createDataSource(): DataSource {
  const configService = new ConfigService();
  const DATABASE_URI = configService.get('DATABASE_URI');

  return new DataSource({
    type: 'postgres',
    url: DATABASE_URI,
    entities: ['./dist/modules/**/*.entity{.ts,.js}'],
    migrations: ['./dist/*-migration{.ts,.js}'],
  });
}

export default createDataSource();
