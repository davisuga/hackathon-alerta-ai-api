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
