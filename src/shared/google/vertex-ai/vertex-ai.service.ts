import { Injectable } from '@nestjs/common';
import { GoogleGenAI, Part } from '@google/genai';
import {
  AiStreamChunk,
  GoogleGenAiModels,
  GoogleGenAiModelsEnum,
} from './vertex-ai.interface';
import { ValidateEnvs } from 'src/shared/general';
import { Log, LogAction, LogType } from 'src/shared/log/log.helper';

export interface GenAiConfig {
  useVertexAI?: boolean;
  location?: string;
  project?: string;
  model?: string;
}

@Injectable()
export class GoogleVertexAiService {
  private readonly genAI: GoogleGenAI;

  constructor() {
    this.genAI = new GoogleGenAI({
      location: 'us-central1',
      project: 'rare-tape-466414-f4',
      vertexai: true,
    });
  }

  async onModuleInit() {
    try {
      const healt_check = await this.healthCheck();
      Log(
        LogType.INFO,
        GoogleVertexAiService.name,
        this.onModuleInit.name,
        LogAction.SUCCESS,
        { healt_check: JSON.stringify(healt_check) },
      );
    } catch (error) {
      Log(
        LogType.ERROR,
        GoogleVertexAiService.name,
        this.onModuleInit.name,
        LogAction.FAILED,
        { error },
      );
    }
  }

  async healthCheck() {
    try {
      return await this.genAI.models.generateContent({
        model: GoogleGenAiModels.GEMINI_2_0_FLASH_001.model,
        contents: 'Olá tudo bem?',
      });
    } catch (error) {
      throw error;
    }
  }

  async *generateContentStream(
    prompt: string,
    currentModel: GoogleGenAiModelsEnum,
  ): AsyncGenerator<AiStreamChunk> {
    const modelChosed = GoogleGenAiModels[currentModel];

    const client = new GoogleGenAI({
      location: modelChosed.location,
      project: modelChosed.project,
      vertexai: true,
    });

    const result = await client.models.generateContentStream({
      model: modelChosed.model,
      contents: prompt,
    });

    for await (const chunk of result) {
      const text = chunk.text || '';
      yield { text };
    }
  }

  async generateContent(prompt: string, currentModel: GoogleGenAiModelsEnum) {
    const modelChosed = GoogleGenAiModels[currentModel];

    const client = new GoogleGenAI({
      location: modelChosed.location,
      project: modelChosed.project,
      vertexai: true,
    });

    return await client.models.generateContent({
      model: modelChosed.model,
      contents: prompt,
    });
  }

  /**
   * Multimodal: accepts Gemini parts (e.g., text + image fileData)
   * Example part: { fileData: { fileUri: 'gs://bucket/key', mimeType: 'image/jpeg' } }
   */
  async generateMultimodalContent(
    parts: Part[],
    currentModel: GoogleGenAiModelsEnum,
  ) {
    const modelChosed = GoogleGenAiModels[currentModel];

    const client = new GoogleGenAI({
      location: modelChosed.location,
      project: modelChosed.project,
      vertexai: true,
    });

    // Align with requested example: pass parts directly as contents
    return await client.models.generateContent({
      model: modelChosed.model,
      contents: parts,
    });
  }
}
