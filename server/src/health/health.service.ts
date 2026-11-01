import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { HealthRepository } from './health.repository';

/** Result returned by GET /api/health. */
export interface HealthStatus {
  status: 'ok';
  database: 'up';
  timestamp: string;
}

/**
 * Health business logic. Reports "ok" only when the database answers, because the
 * platform cannot serve members without it. A failed check is reported as 503 with no internal detail.
 */
@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly healthRepository: HealthRepository) {}

  async check(): Promise<HealthStatus> {
    try {
      await this.healthRepository.ping();
    } catch (error) {
      this.logger.error('Database health check failed', error instanceof Error ? error.stack : String(error));
      throw new ServiceUnavailableException('The database is currently unavailable.');
    }

    return { status: 'ok', database: 'up', timestamp: new Date().toISOString() };
  }
}
