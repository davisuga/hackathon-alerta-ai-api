import { join } from 'path';
import { Log, LogAction, LogType } from '../log/log.helper';

export enum GoogleCloudCredential {
  'google-credentials.json' = 'google-credentials.json',
}

export const GetGoogleCloudCredential = (fileName: GoogleCloudCredential) => {
  const dirs = ['dist', 'resources'];
  const keyFilename = join(process.cwd(), 'resources', fileName);

  Log(LogType.INFO, GetGoogleCloudCredential.name, 'exec', LogAction.STARTED, {
    keyFilename,
  });

  if (!keyFilename) {
    const error = `NOT_FOUND = ${fileName} in [${dirs.join(', ')}]`;
    Log(
      LogType.ERROR,
      GetGoogleCloudCredential.name,
      'exec',
      LogAction.FAILED,
      { keyFilename, error },
    );
    throw new Error(error);
  }

  return keyFilename;
};
