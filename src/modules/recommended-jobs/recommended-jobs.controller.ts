import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { RecommendedJobsService } from './recommended-jobs.service';
import { CateJobsResponse } from './recommended-jobs.types';

@ApiTags('Recommended Jobs')
@Controller('recommended-jobs')
export class RecommendedJobsController {
  constructor(private readonly jobsService: RecommendedJobsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get recommended jobs',
    description: 'Fetches paginated list of recommended jobs from CATe API'
  })
  @ApiQuery({ name: 'page', required: false, description: 'Page number for pagination' })
  @ApiQuery({ name: 'per_page', required: false, description: 'Number of items per page' })
  @ApiResponse({ status: 200, description: 'Returns paginated job listings from CATe' })
  async getAll(
    @Query('page') page?: string,
    @Query('per_page') perPage?: string,
  ): Promise<CateJobsResponse> {
    return this.jobsService.getRecommendedJobs(Number(page), Number(perPage));
  }
}
