import { z } from 'zod';
import { EnvironmentConfigSchema } from './config.schema';

export type EnvironmentConfig = z.infer<typeof EnvironmentConfigSchema>;
