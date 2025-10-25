export enum HealthCheckServiceName {
  DATABASE = 'DATABASE',
}

export enum HealthCheckStatus {
  UP = 'UP',
  DOWN = 'DOWN',
}

export interface IHealthCheck {
  cache: boolean;
}

export interface IHealthCheckResult {
  [key: string]: {
    status: HealthCheckStatus;
    response_time: string;
    message?: string;
  };
}
