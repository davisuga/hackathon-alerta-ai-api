import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RecommendedJobsService } from './recommended-jobs.service';


@Injectable()
export class RecommendedJobsCronService {
  private readonly logger = new Logger(RecommendedJobsCronService.name);
  private running = false;

  // Runs every 30 minutes at second 0 by default.
  // Override via RECOMMENDED_JOBS_CRON if needed.
  @Cron('0 */30 * * * *')
  async handleCron() {
    if (this.running) {
      this.logger.debug('Previous sync still running; skipping this tick.');
      return;
    }
    this.running = true;

    const startedAt = Date.now();
    try {
      const upserted = await this.fetchAndUpsertAll();
      const tookMs = Date.now() - startedAt;
      this.logger.debug(`Recommended jobs cron finished. Upserted: ${upserted}. Took ${tookMs}ms.`);
    } catch (err) {
      const msg = (err as Error)?.stack || String(err);
      this.logger.error('Recommended jobs cron failed: ' + msg);
    } finally {
      this.running = false;
    }
  }

  constructor(private readonly jobsService: RecommendedJobsService) {}

  private async fetchAndUpsertAll(): Promise<number> {
    let finished = false;
    let page = 1;
    let total = 0;

    while (!finished) {
      const url = `http://cate.prefeitura.sp.gov.br/cate-vagas-api/api/public-jobs?page=${page}`;
      const res = await fetch(url);
      this.logger.debug(`Fetching page ${page} - Status: ${res.status}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch page ${page}: HTTP ${res.status}`);
      }
      const responseData = (await res.json()) ;
      const pageJobs = responseData?.data || [];

      if (pageJobs.length) {
        const result = await this.jobsService.importRecommendedJobs(responseData);
        total += result.total ?? pageJobs.length;
      }

      finished = !responseData.next_page_url;
      if (!finished) page += 1;
    }

    return total;
  }
}

