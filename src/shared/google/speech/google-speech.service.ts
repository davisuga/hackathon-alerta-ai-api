import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { SpeechClient } from '@google-cloud/speech';
import { Log, LogAction, LogType } from 'src/shared/log/log.helper';

@Injectable()
export class GoogleSpeechService {
  private client: SpeechClient;

  constructor() {
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      throw new Error('GOOGLE_APPLICATION_CREDENTIALS is required');
    }

    const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS);

    if (!credentials.client_email) {
      throw new Error('Invalid GOOGLE_APPLICATION_CREDENTIALS format');
    }

    this.client = new SpeechClient({
      projectId: credentials.project_id,
      credentials,
    });
  }

  async transcribeAudio(
    audioBuffer: Buffer,
    languageCode: string = 'pt-BR',
    sampleRateHertz: number = 16000,
  ): Promise<string> {
    try {
      const audio = {
        content: audioBuffer.toString('base64'),
      };

      const config = {
        encoding: 'OGG_OPUS' as const,
        sampleRateHertz,
        languageCode,
        enableAutomaticPunctuation: true,
        model: 'default',
      };

      const request = {
        audio,
        config,
      };

      const [response] = await this.client.recognize(request);

      const transcription = response.results
        ?.map((result) => result.alternatives?.[0]?.transcript)
        .filter(Boolean)
        .join('\n');

      return transcription || '';
    } catch (error) {
      Log(
        LogType.ERROR,
        GoogleSpeechService.name,
        this.transcribeAudio.name,
        LogAction.FAILED,
        { error },
      );
      throw new InternalServerErrorException('SPEECH_TRANSCRIPTION_FAILED');
    }
  }

  async transcribeAudioFromUrl(
    gcsUri: string,
    languageCode: string = 'pt-BR',
    sampleRateHertz: number = 16000,
  ): Promise<string> {
    try {
      const audio = {
        uri: gcsUri,
      };

      const config = {
        encoding: 'OGG_OPUS' as const,
        sampleRateHertz,
        languageCode,
        enableAutomaticPunctuation: true,
        model: 'default',
      };

      const request = {
        audio,
        config,
      };

      const [response] = await this.client.recognize(request);

      const transcription = response.results
        ?.map((result) => result.alternatives?.[0]?.transcript)
        .filter(Boolean)
        .join('\n');

      Log(
        LogType.INFO,
        GoogleSpeechService.name,
        this.transcribeAudioFromUrl.name,
        LogAction.SUCCESS,
        { gcsUri, transcription },
      );

      return transcription || '';
    } catch (error) {
      Log(
        LogType.ERROR,
        GoogleSpeechService.name,
        this.transcribeAudioFromUrl.name,
        LogAction.FAILED,
        { gcsUri, error },
      );
      throw new InternalServerErrorException('SPEECH_TRANSCRIPTION_FAILED');
    }
  }

  async transcribeLongAudio(
    gcsUri: string,
    languageCode: string = 'pt-BR',
  ): Promise<string> {
    try {
      const audio = {
        uri: gcsUri,
      };

      const config = {
        encoding: 'OGG_OPUS' as const,
        languageCode,
        enableAutomaticPunctuation: true,
        model: 'default',
      };

      const request = {
        audio,
        config,
      };

      const [operation] = await this.client.longRunningRecognize(request);

      const [response] = await operation.promise();

      const transcription = response.results
        ?.map((result) => result.alternatives?.[0]?.transcript)
        .filter(Boolean)
        .join('\n');

      Log(
        LogType.INFO,
        GoogleSpeechService.name,
        this.transcribeLongAudio.name,
        LogAction.SUCCESS,
        { gcsUri, transcription },
      );

      return transcription || '';
    } catch (error) {
      Log(
        LogType.ERROR,
        GoogleSpeechService.name,
        this.transcribeLongAudio.name,
        LogAction.FAILED,
        { gcsUri, error },
      );
      throw new InternalServerErrorException('SPEECH_TRANSCRIPTION_FAILED');
    }
  }
}
