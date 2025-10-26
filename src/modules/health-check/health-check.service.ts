import { DateTime } from 'luxon';
import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

import {
  HealthCheckServiceName,
  HealthCheckStatus,
  IHealthCheckResult,
} from './health-check.interface';
import { CalculateTimeBetweenDates, GetEnvironment } from 'src/shared/general';

@Injectable()
export class HealthCheckService {
  constructor(
    @InjectConnection() private readonly mongoConnection: Connection,
  ) {}

  async execute() {
    const start = Date.now();

    const result: IHealthCheckResult[] = [await this.checkMongoDB()];
    const resultIsCache: boolean = false;

    const overallResponseTime = Date.now() - start;

    return {
      environment: GetEnvironment(),
      time: this.calculateTimeBetweenDates(),
      result_total_time: `${overallResponseTime}ms`,
      result_is_cache: resultIsCache,
      result,
    };
  }

  private calculateTimeBetweenDates() {
    const lastDeploy = process.env.LAST_DEPLOY
      ? DateTime.fromISO(process.env.LAST_DEPLOY)
      : DateTime.now();

    const now = DateTime.now();

    return CalculateTimeBetweenDates(lastDeploy, now);
  }

  private async checkService(
    serviceName: HealthCheckServiceName,
    serviceCheck: () => Promise<any>,
  ): Promise<IHealthCheckResult> {
    const start = Date.now();

    // Timeout wrapper
    const withTimeout = (promise: Promise<any>, ms: number) => {
      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(
          () => reject(new Error('TIMEOUT_EXCEEDED')),
          ms,
        );
        promise
          .then((value) => {
            clearTimeout(timeoutId);
            resolve(value);
          })
          .catch((error) => {
            clearTimeout(timeoutId);
            reject(error instanceof Error ? error : new Error(String(error)));
          });
      });
    };

    try {
      await withTimeout(serviceCheck(), 3000); // 3-second timeout
      const responseTime = Date.now() - start;
      return {
        [serviceName]: {
          status: HealthCheckStatus.UP,
          response_time: `${responseTime}ms`,
        },
      };
    } catch (error) {
      const responseTime = Date.now() - start;
      return {
        [serviceName]: {
          status: HealthCheckStatus.DOWN,
          response_time: `${responseTime}ms`,
          message: error.message,
        },
      };
    }
  }

  private async checkMongoDB(): Promise<IHealthCheckResult> {
    if (!this.mongoConnection.db) {
      return {
        [HealthCheckServiceName.DATABASE]: {
          response_time: `0ms`,
          status: HealthCheckStatus.DOWN,
          message: 'CONNECTION_NOT_ESTABLISHED',
        },
      };
    }

    return this.checkService(HealthCheckServiceName.DATABASE, () =>
      this.mongoConnection.db!.admin().ping(),
    );
  }
}
