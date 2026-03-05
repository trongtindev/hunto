import { z } from 'zod';
import databaseSchema from './schemas/database.schema';

export const EnvironmentConfigSchema = z.object({
  ...databaseSchema,
  PORT: z.number().default(3000),
});
