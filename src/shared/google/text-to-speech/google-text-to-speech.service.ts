import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { Log, LogAction, LogType } from 'src/shared/log/log.helper';

@Injectable()
export class GoogleTextToSpeechService {
  private client: TextToSpeechClient;

  constructor() {
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      throw new Error('GOOGLE_APPLICATION_CREDENTIALS is required');
    }

    this.client = new TextToSpeechClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });
  }

  async synthesizeSpeech(
    text: string,
    languageCode: string = 'pt-BR',
    voiceName: string = 'pt-BR-Wavenet-D', // Voz feminina brasileira
  ): Promise<Buffer> {
    try {
      const request = {
        input: { text },
        voice: {
          languageCode,
          name: voiceName,
          ssmlGender: 'FEMALE' as const,
        },
        audioConfig: {
          audioEncoding: 'OGG_OPUS' as const, // WhatsApp aceita OGG Opus
          speakingRate: 1.0,
          pitch: 0.0,
        },
      };

      const [response] = await this.client.synthesizeSpeech(request);

      if (!response.audioContent) {
        throw new Error('No audio content received from TTS');
      }

      return Buffer.from(response.audioContent);
    } catch (error) {
      Log(
        LogType.ERROR,
        GoogleTextToSpeechService.name,
        this.synthesizeSpeech.name,
        LogAction.FAILED,
        { text, error },
      );
      throw new InternalServerErrorException('TEXT_TO_SPEECH_FAILED');
    }
  }
}
