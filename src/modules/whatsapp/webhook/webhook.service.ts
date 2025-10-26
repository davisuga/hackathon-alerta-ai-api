import {
  WABAClient,
  WABAErrorAPI,
  Webhook,
  WebhookMessage,
  WebhookContact,
  WebhookMetadata,
} from 'whatsapp-business';
import { Injectable } from '@nestjs/common';
import { ValidateEnvs } from 'src/shared/general';
import { MutateMessageService } from 'src/modules/messages/mutate/mutate.service';
import {
  MessageProvider,
  MessageStatus,
} from 'src/modules/messages/messages.enum';
import { MutateUserService } from 'src/modules/user/mutate/mutate.service';
import { Types } from 'mongoose';
import { GoogleCloudStorageService } from 'src/shared/google/cloud/google-cloud-storage.service';
import { GoogleSpeechService } from 'src/shared/google/speech/google-speech.service';
import { GoogleTextToSpeechService } from 'src/shared/google/text-to-speech/google-text-to-speech.service';
import { IGoogleStorageBucket } from 'src/shared/google/cloud/google-cloud-storage.interface';
import { Readable } from 'stream';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';
import { GoogleGenAiModelsEnum } from 'src/shared/google/vertex-ai/vertex-ai.interface';
import { PromptService } from './prompt.service';
import { PaginateMessageService } from 'src/modules/messages/paginate/paginate.service';
import { SortOrder } from 'src/shared/pagination';
import { ExtractProfileService } from 'src/modules/user/user-profile/extract/extract-profile.service';

@Injectable()
export class WhatsAppWebhookService {
  client: WABAClient;

  constructor(
    private mutateMessageService: MutateMessageService,
    private mutateUserService: MutateUserService,
    private googleCloudStorageService: GoogleCloudStorageService,
    private googleSpeechService: GoogleSpeechService,
    private googleTextToSpeechService: GoogleTextToSpeechService,
    private googleVertexAiService: GoogleVertexAiService,
    private promptService: PromptService,
    private paginateMessageService: PaginateMessageService,
    private extractProfileService: ExtractProfileService,
  ) {
    const envVars = {
      apiToken: 'META_TOKEN',
      accountId: 'META_ACCOUNT_ID',
      phoneId: 'META_BUSINESS_PHONE_ID',
    };

    const config = ValidateEnvs(envVars);

    this.client = new WABAClient(config as any);
  }

  async onModuleInit() {
    try {
      const res = await this.client.getBusinessPhoneNumbers();

      // const helloWorld = await this.client.sendMessage({
      //   to: process.env.META_TEST_NUMBER!,
      //   type: 'text',
      //   text: {
      //     body: 'Hello, this is a test message from WhatsApp Business API!',
      //   },
      // });

      console.log(res);
    } catch (err) {
      const error: WABAErrorAPI = err;
      console.error(error.message);
    }
  }

  async execute(payload: Webhook) {
    try {
      const entry = payload.entry[0];
      const changes = entry.changes[0];
      const value = changes.value;

      if (value.messages) {
        for (const message of value.messages) {
          await this.handleMessage(message, value.contacts[0], value.metadata);
        }
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
    }

    return payload;
  }

  private async handleMessage(
    message: WebhookMessage,
    contact: WebhookContact,
    metadata: WebhookMetadata,
  ) {
    const getUser = await this.mutateUserService.findOrCreateByPhone(
      message.from,
      contact.profile.name,
    );

    const user = new Types.ObjectId(getUser?._id?.toString());

    if (message.type === 'text' && message.text) {
      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.text.body,
          timestamp: message.timestamp,
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });

      // Responder com texto (usando IA)
      await this.respondWithText(message, message.text.body, contact);
      return; // Retorna aqui para não enviar a mensagem padrão "Ok!"
    }

    if (message.type === 'image' && message.image) {
      const mediaData = await this.client.getMedia(message.image.id);
      const imagePath = await this.downloadMedia(
        message.image.id,
        message.id,
        user,
      );

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.image.caption,
          timestamp: message.timestamp,
          media: {
            url: imagePath,
            mimeType: mediaData.mime_type,
          },
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });

      // Responder com análise de imagem (Gemini)
      await this.respondWithImage(
        message,
        contact,
        imagePath,
        mediaData.mime_type,
        message.image.caption,
      );
      return;
    }

    if (message.type === 'video' && message.video) {
      const mediaData = await this.client.getMedia(message.video.id);
      const videoPath = await this.downloadMedia(
        message.video.id,
        message.id,
        user,
      );

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: message.video.caption,
          timestamp: message.timestamp,
          media: {
            url: videoPath,
            mimeType: mediaData.mime_type,
          },
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });
    }

    if (message.type === 'audio' && message.audio) {
      const mediaData = await this.client.getMedia(message.audio.id);
      const audioPath = await this.downloadMedia(
        message.audio.id,
        message.id,
        user,
      );

      // Transcrever o áudio usando Google Speech-to-Text
      const gcsUri = `gs://${IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO}/${audioPath}`;
      const transcription =
        await this.googleSpeechService.transcribeAudioFromUrl(gcsUri, 'pt-BR');

      await this.mutateMessageService.create({
        user,
        provider: MessageProvider.WHATSAPP,
        status: MessageStatus.RECEIVED,
        phone: message.from,
        message: {
          id: message.id,
          type: message.type,
          body: transcription,
          timestamp: message.timestamp,
          media: {
            url: audioPath,
            mimeType: mediaData.mime_type,
          },
        },
        contact: {
          name: contact.profile.name,
          wa_id: contact.wa_id,
        },
        metadata: {
          phone_number_id: metadata.phone_number_id,
          display_phone_number: metadata.display_phone_number,
        },
      });

      // Responder com áudio
      await this.respondWithAudio(message, transcription, user, contact);
      return; // Retorna aqui para não enviar a mensagem de texto padrão
    }

    await this.client.markMessageAsRead(message.id);

    await this.client.sendMessage({
      type: 'text',
      to: message.from,
      text: { body: 'Ok!' },
      context: {
        message_id: message.id,
      },
    });
  }

  private async respondWithImage(
    message: WebhookMessage,
    contact: WebhookContact,
    gcsPath: string,
    mimeType: string,
    caption?: string,
  ) {
    try {
      // 0. Buscar histórico de conversa (últimas 5 mensagens respondidas)
      const historyResult = await this.paginateMessageService.execute({
        phone: message.from,
        status: [MessageStatus.ANSWERED],
        limit: 5,
        sort_by: 'created_at',
        sort_order: SortOrder.desc,
        page: 1,
      });
      const formattedHistory = this.promptService.formatConversationHistory(
        historyResult.records,
      );

      // 1. Montar prompt específico para imagem
      const aiPrompt = this.promptService.getImageResponsePrompt(
        caption,
        contact.profile.name,
        formattedHistory,
      );

      // 2. Baixar imagem via Signed URL e enviar como inlineData (base64)
      const signedUrl = await this.googleCloudStorageService.getSignedUrl(
        gcsPath,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
        60 * 60 * 1000,
      );

      const imgRes = await fetch(signedUrl);
      if (!imgRes.ok) throw new Error('Failed to fetch image signed URL');
      const imgBuffer = Buffer.from(await imgRes.arrayBuffer());
      const base64ImageFile = imgBuffer.toString('base64');


      const parts = [
        { inlineData: { mimeType, data: base64ImageFile } },
        { text: aiPrompt },
      ];

      const result = await this.googleVertexAiService.generateMultimodalContent(
        parts,
        GoogleGenAiModelsEnum.GEMINI_2_5_FLASH,
      );

      // 3. Extrair texto da resposta
      const fullText = this.extractTextFromGenAIResponse(result) || '';

      await this.client.markMessageAsRead(message.id);

      // 4. Enviar mensagens de texto (suportando separação por |)
      const segments = fullText
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);

      if (segments.length === 0) {
        const fallbackText = this.promptService.getOffTopicRedirectPrompt();
        await this.sendTextMessage(fallbackText, message.from, message.id);
      } else {
        for (const seg of segments) {
          await this.sendTextMessage(seg, message.from, message.id);
        }
      }

      // 5. Persistir resposta
      const updatedMessage = await this.mutateMessageService.updateReply(
        message.id,
        {
          type: 'text',
          text: fullText,
          timestamp: new Date().toISOString(),
        },
      );

      if (updatedMessage) {
        updatedMessage.status = MessageStatus.ANSWERED;
        await updatedMessage.save();
      }
    } catch (error) {
      console.error('Error responding with image:', error);

      // Fallback
      await this.client.sendMessage({
        type: 'text',
        to: message.from,
        text: {
          body:
            'Recebi sua imagem! Tive um problema ao analisar agora, mas posso te ajudar com vagas e cursos. Me conta: em qual área você tem interesse?',
        },
        context: {
          message_id: message.id,
        },
      });
    }
  }

  private extractTextFromGenAIResponse(result: any): string | undefined {
    try {
      // Prefer SDK helper if present
      const maybeTextFn = result?.response?.text;
      if (typeof maybeTextFn === 'function') {
        const t = result.response.text();
        if (t && typeof t === 'string' && t.trim()) return t;
      }

      // Handle both shapes: result.response.candidates or top-level candidates
      const candidates = result?.response?.candidates || result?.candidates;
      if (!candidates || candidates.length === 0) return undefined;
      const parts = candidates[0]?.content?.parts || [];
      const text = parts
        .map((p: any) => (typeof p === 'string' ? p : p?.text))
        .filter((t: any) => typeof t === 'string' && t.length > 0)
        .join('');
      return text || undefined;
    } catch (e) {
      return undefined;
    }
  }

  private async respondWithAudio(
    message: WebhookMessage,
    transcription: string,
    userId: Types.ObjectId,
    contact: WebhookContact,
  ) {
    try {
      // 0. Buscar histórico de conversa (últimas 5 mensagens respondidas)
      const historyResult = await this.paginateMessageService.execute({
        phone: message.from,
        status: [MessageStatus.ANSWERED],
        limit: 5,
        sort_by: 'created_at',
        sort_order: SortOrder.desc,
        page: 1,
      });
      const formattedHistory = this.promptService.formatConversationHistory(
        historyResult.records,
      );

      // 0.1. Extrair e atualizar perfil do usuário em background
      this.extractProfileService
        .extractAndUpdateProfile(userId, transcription, formattedHistory)
        .catch((err) =>
          console.error('Profile extraction failed (non-blocking):', err),
        );

      // 1. Gerar resposta com IA usando streaming para ser mais rápido
      const aiPrompt = this.promptService.getAudioResponsePrompt(
        transcription,
        contact.profile.name,
        formattedHistory,
      );

      // Usar streaming e processar com delimitador | para enviar mais rápido
      let fullResponseText = '';
      let currentChunk = '';
      const DELIMITER = '|'; // Delimitador especial do prompt
      const MIN_CHARS_PER_AUDIO = 1;
      const MAX_CHARS_PER_AUDIO = 200; // Máximo: ~13 segundos de fala
      const audioChunksToSend: string[] = [];
      let chunkIndex = 0;

      const aiStream = this.googleVertexAiService.generateContentStream(
        aiPrompt,
        GoogleGenAiModelsEnum.GEMINI_2_0_FLASH_001,
      );

      await this.client.markMessageAsRead(message.id);

      for await (const streamChunk of aiStream) {
        fullResponseText += streamChunk.text;
        currentChunk += streamChunk.text;

        // Prioridade 1: Verificar se há delimitador |
        if (currentChunk.includes(DELIMITER)) {
          const parts = currentChunk.split(DELIMITER);

          // Coletar todos os chunks completos (exceto o último que pode estar incompleto)
          for (let i = 0; i < parts.length - 1; i++) {
            const textToSend = parts[i].trim();
            // Validar tamanho mínimo
            if (textToSend && textToSend.length >= MIN_CHARS_PER_AUDIO) {
              audioChunksToSend.push(textToSend);
            } else if (textToSend) {
              // Se for muito curto, juntar com o próximo chunk
              if (i + 1 < parts.length) {
                currentChunk = textToSend + ' ' + parts[i + 1];
                i++; // Pular o próximo já que juntamos
              }
            }
          }

          // Manter o último pedaço (pode estar incompleto)
          currentChunk = parts[parts.length - 1];
        }
        // Prioridade 2: Fallback se não houver | e atingir limite de caracteres
        else if (currentChunk.length >= MAX_CHARS_PER_AUDIO) {
          const sentenceEnd = this.findSentenceEnd(currentChunk);

          if (sentenceEnd > 0) {
            const textToSend = currentChunk.substring(0, sentenceEnd).trim();
            const remaining = currentChunk.substring(sentenceEnd).trim();

            audioChunksToSend.push(textToSend);
            currentChunk = remaining;
          }
        }
      }

      // Adicionar último chunk se houver
      if (currentChunk.trim()) {
        audioChunksToSend.push(currentChunk.trim());
      }

      // Fallback se não houver resposta
      if (!fullResponseText.trim()) {
        const fallbackText = this.promptService.getOffTopicRedirectPrompt();
        audioChunksToSend.push(fallbackText);
      }

      // Enviar áudios SEQUENCIALMENTE para manter a ordem
      for (const chunkText of audioChunksToSend) {
        await this.sendAudioChunk(
          chunkText,
          message.from,
          message.id,
          userId,
          chunkIndex++,
        );
      }

      console.log(`${audioChunksToSend.length} audio(s) sent to ${message.from}`);

      // Salvar resposta no banco de dados e atualizar status
      const updatedMessage = await this.mutateMessageService.updateReply(message.id, {
        type: 'audio',
        text: fullResponseText,
        audioChunks: audioChunksToSend.length,
        timestamp: new Date().toISOString(),
      });

      if (updatedMessage) {
        updatedMessage.status = MessageStatus.ANSWERED;
        await updatedMessage.save();
      }
    } catch (error) {
      console.error('Error responding with audio:', error);

      // Fallback: enviar resposta em texto se falhar
      await this.client.sendMessage({
        type: 'text',
        to: message.from,
        text: {
          body: 'Desculpe, tive um problema ao processar sua mensagem de áudio.',
        },
        context: {
          message_id: message.id,
        },
      });
    }
  }

  private async respondWithText(
    message: WebhookMessage,
    text: string,
    contact: WebhookContact,
  ) {
    try {
      // 0. Buscar histórico de conversa (últimas 5 mensagens respondidas)
      const historyResult = await this.paginateMessageService.execute({
        phone: message.from,
        status: [MessageStatus.ANSWERED],
        limit: 5,
        sort_by: 'created_at',
        sort_order: SortOrder.desc,
        page: 1,
      });
      const formattedHistory = this.promptService.formatConversationHistory(
        historyResult.records,
      );

      // 0.1. Extrair e atualizar perfil do usuário em background
      const getUser = await this.mutateUserService.findOrCreateByPhone(
        message.from,
        contact.profile.name,
      );
      const userId = new Types.ObjectId(getUser?._id?.toString());

      this.extractProfileService
        .extractAndUpdateProfile(userId, text, formattedHistory)
        .catch((err) =>
          console.error('Profile extraction failed (non-blocking):', err),
        );

      // 1. Gerar resposta com IA usando streaming
      const aiPrompt = this.promptService.getTextResponsePrompt(
        text,
        contact.profile.name,
        formattedHistory,
      );

      let fullResponseText = '';
      let currentChunk = '';
      const DELIMITER = '|';
      const textPromises: Promise<void>[] = [];

      const aiStream = this.googleVertexAiService.generateContentStream(
        aiPrompt,
        GoogleGenAiModelsEnum.GEMINI_2_0_FLASH_001,
      );

      await this.client.markMessageAsRead(message.id);

      for await (const streamChunk of aiStream) {
        fullResponseText += streamChunk.text;
        currentChunk += streamChunk.text;

        // Verificar se há delimitador |
        if (currentChunk.includes(DELIMITER)) {
          const parts = currentChunk.split(DELIMITER);

          // Enviar todos os chunks completos
          for (let i = 0; i < parts.length - 1; i++) {
            const textToSend = parts[i].trim();
            if (textToSend) {
              const promise = this.sendTextMessage(
                textToSend,
                message.from,
                message.id,
              );
              textPromises.push(promise);
            }
          }

          // Manter o último pedaço
          currentChunk = parts[parts.length - 1];
        }
      }

      // Enviar último chunk se houver
      if (currentChunk.trim()) {
        const promise = this.sendTextMessage(
          currentChunk.trim(),
          message.from,
          message.id,
        );
        textPromises.push(promise);
      }

      // Fallback se não houver resposta
      if (!fullResponseText.trim()) {
        const fallbackText = this.promptService.getOffTopicRedirectPrompt();
        await this.sendTextMessage(fallbackText, message.from, message.id);
      }

      // Aguardar todas as mensagens serem enviadas
      await Promise.all(textPromises);

      console.log(
        `${textPromises.length} text message(s) sent to ${message.from}`,
      );

      // Salvar resposta no banco de dados e atualizar status
      const updatedMessage = await this.mutateMessageService.updateReply(message.id, {
        type: 'text',
        text: fullResponseText,
        messageChunks: textPromises.length,
        timestamp: new Date().toISOString(),
      });

      if (updatedMessage) {
        updatedMessage.status = MessageStatus.ANSWERED;
        await updatedMessage.save();
      }
    } catch (error) {
      console.error('Error responding with text:', error);

      // Fallback
      await this.client.sendMessage({
        type: 'text',
        to: message.from,
        text: { body: 'Desculpe, tive um problema ao processar sua mensagem.' },
        context: {
          message_id: message.id,
        },
      });
    }
  }

  /**
   * Envia uma mensagem de texto para o WhatsApp
   */
  private async sendTextMessage(
    text: string,
    to: string,
    originalMessageId: string,
  ): Promise<void> {
    try {
      await this.client.sendMessage({
        type: 'text',
        to,
        text: { body: text },
        context: {
          message_id: originalMessageId,
        },
      });

      console.log(`Text message sent: ${text.substring(0, 50)}...`);
    } catch (error) {
      console.error('Error sending text message:', error);
      throw error;
    }
  }

  /**
   * Encontra o final da última frase completa no texto
   */
  private findSentenceEnd(text: string): number {
    // Procura por: . ! ? seguido de espaço ou fim de string
    const sentenceEnders = ['. ', '! ', '? ', '.\n', '!\n', '?\n'];
    let lastEnd = -1;

    for (const ender of sentenceEnders) {
      const pos = text.lastIndexOf(ender);
      if (pos > lastEnd) {
        lastEnd = pos + ender.length;
      }
    }

    // Se não encontrou nenhum, procura por vírgula
    if (lastEnd === -1) {
      const commaPos = text.lastIndexOf(', ');
      if (commaPos > 0) {
        lastEnd = commaPos + 2;
      }
    }

    return lastEnd;
  }

  /**
   * Envia um chunk de áudio para o WhatsApp
   */
  private async sendAudioChunk(
    text: string,
    to: string,
    originalMessageId: string,
    userId: Types.ObjectId,
    chunkIndex: number,
  ): Promise<void> {
    try {
      // 1. Converter texto em áudio (Text-to-Speech)
      const audioBuffer = await this.googleTextToSpeechService.synthesizeSpeech(
        text,
        'pt-BR',
        'pt-BR-Wavenet-A',
      );

      // 2. Upload do áudio para GCS
      const responseAudioId = `response-${originalMessageId}-${chunkIndex}`;
      const filename = `${responseAudioId}.ogg`;
      const folderPath = `assets/${userId}/responses`;

      const audioStream = new Readable();
      audioStream.push(audioBuffer);
      audioStream.push(null);

      const multerFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: filename,
        encoding: '7bit',
        mimetype: 'audio/ogg',
        size: audioBuffer.length,
        buffer: audioBuffer,
        stream: audioStream,
        destination: '',
        filename: '',
        path: '',
      };

      const uploadResult = await this.googleCloudStorageService.uploadFile(
        folderPath,
        filename,
        multerFile,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
      );

      // 3. Gerar signed URL (válida por 24 horas)
      const signedUrl = await this.googleCloudStorageService.getSignedUrl(
        uploadResult.path,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
        24 * 60 * 60 * 1000,
      );

      // 4. Enviar áudio via WhatsApp
      await this.client.sendMessage({
        type: 'audio',
        to,
        audio: {
          link: signedUrl,
        },
        context: {
          message_id: originalMessageId,
        },
      });

      console.log(
        `Audio chunk ${chunkIndex} sent: ${text.substring(0, 50)}...`,
      );
    } catch (error) {
      console.error(`Error sending audio chunk ${chunkIndex}:`, error);
      throw error;
    }
  }

  private async downloadMedia(
    mediaId: string,
    messageId: string,
    userId: Types.ObjectId,
  ): Promise<string> {
    try {
      const mediaData = await this.client.getMedia(mediaId);

      const response = await fetch(mediaData.url, {
        headers: {
          Authorization: `Bearer ${process.env.META_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download media: ${response.statusText}`);
      }

      const buffer = await response.arrayBuffer();
      const fileBuffer = Buffer.from(buffer);

      const mimeType = mediaData.mime_type;
      const ext = mimeType.split('/')[1] || 'jpg';
      const filename = `${messageId}.${ext}`;

      let mediaType = 'other';
      if (mimeType.startsWith('image/')) {
        mediaType = 'photos';
      } else if (mimeType.startsWith('video/')) {
        mediaType = 'videos';
      } else if (mimeType.startsWith('audio/')) {
        mediaType = 'audios';
      }

      const folderPath = `assets/${userId}/${mediaType}`;

      const stream = new Readable();
      stream.push(fileBuffer);
      stream.push(null);

      const multerFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: filename,
        encoding: '7bit',
        mimetype: mimeType,
        size: fileBuffer.length,
        buffer: fileBuffer,
        stream: stream,
        destination: '',
        filename: '',
        path: '',
      };

      const uploadResult = await this.googleCloudStorageService.uploadFile(
        folderPath,
        filename,
        multerFile,
        IGoogleStorageBucket.HACKATHON_DEVS_IMPACTO,
        false,
      );

      console.log(`Media uploaded to GCS: ${uploadResult.path}`);
      return uploadResult.path;
    } catch (error) {
      console.error('Error downloading media:', error);
      throw error;
    }
  }
}
