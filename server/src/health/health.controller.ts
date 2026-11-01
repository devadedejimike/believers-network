import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { HealthService, type HealthStatus } from './health.service';

/** Public endpoint that load balancers and monitoring tools can call. */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOkResponse({ description: 'The API and database are working.' })
  @ApiServiceUnavailableResponse({ description: 'The database cannot be reached.' })
  check(): Promise<HealthStatus> {
    return this.healthService.check();
  }
}
