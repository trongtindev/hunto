import { Injectable, Logger } from '@nestjs/common';
import { EnvironmentConfigSchema } from './config.schema';
import { EnvironmentConfig } from './config.types';
import dotenv from 'dotenv';

@Injectable()
export class ConfigService {
  private readonly logger = new Logger(ConfigService.name);
  private readonly config: EnvironmentConfig;

  constructor() {
    dotenv.config();
    this.config = this.loadAndValidateConfig();
  }

  private loadAndValidateConfig(): EnvironmentConfig {
    // Validate configuration
    const result = EnvironmentConfigSchema.safeParse(process.env);

    if (!result.success) {
      this.logValidationErrors(result.error);
      throw new Error('Configuration validation failed');
    }

    this.logger.log('Configuration loaded and validated successfully');
    return result.data;
  }

  private logValidationErrors(error: any): void {
    error.issues.forEach((issue: any) => {
      this.logger.error(
        `Config error: ${issue.path.join('.')} - ${issue.message}`,
      );
    });
  }

  get<K extends keyof EnvironmentConfig>(key: K): EnvironmentConfig[K] {
    return this.config[key];
  }

  /**
   * @deprecated
   */
  get env(): EnvironmentConfig {
    return this.config;
  }

  get all(): EnvironmentConfig {
    return this.config;
  }
}
