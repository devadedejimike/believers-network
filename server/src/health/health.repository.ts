import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.module';

/**
 * Data-access for health checks. Its only job is to confirm the database answers a trivial query.
 */
@Injectable()
export class HealthRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Runs a no-op query. Resolves when PostgreSQL responds, and rejects otherwise. */
  async ping(): Promise<void> {
    await this.prisma.$queryRaw`SELECT 1`;
  }
}
