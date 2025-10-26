import { DateTime } from 'luxon';

export const ValidateEnvs = (envVars: Record<string, string>) => {
  return Object.entries(envVars).reduce(
    (acc, [key, envVar]) => {
      const value = process.env[envVar];
      if (!value) {
        throw new Error(`${envVar} environment variable is required`);
      }
      acc[key] = value;
      return acc;
    },
    {} as Record<string, string>,
  );
};

export function GetEnvironment(): string {
  return (
    process.env.APP_ENV ||
    process.env.NODE_ENV ||
    'DEVELOP'
  ).toUpperCase();
}

export function CalculateTimeBetweenDates(start: DateTime, end: DateTime) {
  const diff = end.diff(start, [
    'years',
    'months',
    'days',
    'hours',
    'minutes',
    'seconds',
  ]);

  return {
    start,
    end,
    years: Math.floor(diff.years),
    months: Math.floor(diff.months),
    days: Math.floor(diff.days),
    hours: Math.floor(diff.hours),
    minutes: Math.floor(diff.minutes),
    seconds: Math.floor(diff.seconds),
  };
}

export const removeUndefinedFields = (obj: object) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  );
};
