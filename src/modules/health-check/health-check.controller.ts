import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheckService } from './health-check.service';

@ApiTags('Health Check')
@Controller()
export class HealthCheckController {
  constructor(private healthCheckService: HealthCheckService) {}

  @Get()
  @ApiOperation({
    summary: 'Application health check',
    description: 'Returns application status, uptime, and last deployment timestamp'
  })
  @ApiResponse({ status: 200, description: 'Application is healthy and running' })
  async healthCheck() {
    return this.healthCheckService.execute();
  }
}
