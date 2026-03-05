import type z from 'zod';
import { ExampleInfoSchema } from '../schemas/example/info.schema';

export type Example = z.infer<typeof ExampleInfoSchema>;
