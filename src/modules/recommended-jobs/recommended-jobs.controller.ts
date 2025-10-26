import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { RecommendedJobsService } from './recommended-jobs.service';
import { CateJobsResponse } from './recommended-jobs.types';

@Controller('recommended-jobs')
export class RecommendedJobsController {
  constructor(private readonly jobsService: RecommendedJobsService) {}

  @Get()
  async getAll(
    @Query('page') page?: string,
    @Query('per_page') perPage?: string,
  ): Promise<CateJobsResponse> {
    return this.jobsService.getRecommendedJobs(Number(page), Number(perPage));
  }
}
