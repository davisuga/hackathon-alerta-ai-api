import { Injectable, Logger } from '@nestjs/common';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';
import { GoogleGenAiModelsEnum } from 'src/shared/google/vertex-ai/vertex-ai.interface';
import { Types } from 'mongoose';
import { MutateUserProfileService } from '../mutate/mutate.service';
import {
  EducationLevel,
  HousingStatus,
  WorkHistory,
  Gender,
  SexualOrientation,
  Race,
  Disabilities,
  SocialPrograms,
  InterestCategory,
  EconomiaCriativaSubInterest,
  GastronomiaSubInterest,
  GestaoEmpreendedorismoTrabalhoSubInterest,
  MeioAmbienteSustentabilidadeSubInterest,
  SaudeBemEstarSubInterest,
  TecnologiaSubInterest,
} from '../user-profile.interfaces';

@Injectable()
export class ExtractProfileService {
  private readonly logger = new Logger(ExtractProfileService.name);

  constructor(
    private googleVertexAiService: GoogleVertexAiService,
    private mutateUserProfileService: MutateUserProfileService,
  ) {}

  async extractAndUpdateProfile(
    userId: Types.ObjectId,
    userMessage: string,
    conversationHistory?: string,
  ): Promise<void> {
    try {
      // Buscar perfil atual
      const currentProfile =
        await this.mutateUserProfileService.getProfile(userId);

      // Montar prompt de extração
      const extractionPrompt = this.buildExtractionPrompt(
        userMessage,
        conversationHistory,
        currentProfile,
      );

      // Chamar IA para extrair dados
      const response = await this.googleVertexAiService.generateContent(
        extractionPrompt,
        GoogleGenAiModelsEnum.GEMINI_2_0_FLASH_001,
      );

      // Parse da resposta JSON
      const responseText = response.text || '';
      const extractedData = this.parseExtractionResponse(responseText);

      if (extractedData && Object.keys(extractedData).length > 0) {
        // Atualizar perfil com dados extraídos
        await this.mutateUserProfileService.updateProfile(
          userId,
          extractedData,
        );
        this.logger.log(
          `Profile updated with extracted data: ${Object.keys(extractedData).join(', ')}`,
        );
      }
    } catch (error) {
      this.logger.error(`Error extracting profile data: ${error.message}`);
      // Não propagar o erro para não quebrar o fluxo principal
    }
  }

  private buildExtractionPrompt(
    userMessage: string,
    conversationHistory?: string,
    currentProfile?: any,
  ): string {
    const context = conversationHistory
      ? `Histórico da conversa:\n${conversationHistory}\n\n`
      : '';

    const currentData = currentProfile
      ? `\nDados atuais do perfil:\n${JSON.stringify(currentProfile, null, 2)}\n`
      : '';

    // Gerar valores dos enums dinamicamente
    const educationLevels = Object.values(EducationLevel).join('|');
    const housingStatuses = Object.values(HousingStatus).join('|');
    const workHistories = Object.values(WorkHistory).join('|');
    const genders = Object.values(Gender).join('|');
    const sexualOrientations = Object.values(SexualOrientation).join('|');
    const races = Object.values(Race).join('|');
    const disabilities = Object.values(Disabilities).join('|');
    const socialPrograms = Object.values(SocialPrograms).join('|');
    const interests = Object.values(InterestCategory).join('|');

    // Sub-interesses
    const economiaCriativaSubInterests = Object.values(EconomiaCriativaSubInterest).join('|');
    const gastronomiaSubInterests = Object.values(GastronomiaSubInterest).join('|');
    const gestaoSubInterests = Object.values(GestaoEmpreendedorismoTrabalhoSubInterest).join('|');
    const meioAmbienteSubInterests = Object.values(MeioAmbienteSustentabilidadeSubInterest).join('|');
    const saudeSubInterests = Object.values(SaudeBemEstarSubInterest).join('|');
    const tecnologiaSubInterests = Object.values(TecnologiaSubInterest).join('|');

    return `Você é um assistente especializado em extrair informações de perfil de usuários a partir de conversas naturais em WhatsApp.

${context}Mensagem atual do usuário: "${userMessage}"
${currentData}
Sua tarefa é identificar e extrair APENAS as informações mencionadas explicitamente na mensagem do usuário.

IMPORTANTE:
- Seja conservador: só extraia dados que foram CLARAMENTE mencionados
- Se não tiver certeza, não inclua o campo
- Para pessoas sem alfabetização, aceite respostas faladas simples (ex: "tenho 35 anos" → birth_date calculado)
- Mantenha dados já existentes se não foram mencionados novamente
- Use snake_case para os nomes dos campos

Campos possíveis para extrair:
{
  "name": "string",
  "email": "string",
  "phone": "string (apenas números)",
  "cpf": "string (apenas números)",
  "birth_date": "ISO date string",
  "nationality": "string",
  "monthly_income": "number",
  "live_in_sao_paulo": "boolean",
  "education_level": "string (${educationLevels})",
  "housing_status": "string (${housingStatuses})",
  "work_history": "string (${workHistories})",
  "gender": "string (${genders})",
  "sexual_orientation": "string (${sexualOrientations})",
  "race": "string (${races})",
  "disabilities": ["array de strings (${disabilities})"],
  "social_programs": ["array de strings (${socialPrograms})"],
  "interests": ["array de strings (${interests})"],
  "sub_interests": ["array de strings - opções por categoria:
    - Economia Criativa: ${economiaCriativaSubInterests}
    - Gastronomia: ${gastronomiaSubInterests}
    - Gestão/Empreendedorismo: ${gestaoSubInterests}
    - Meio Ambiente: ${meioAmbienteSubInterests}
    - Saúde: ${saudeSubInterests}
    - Tecnologia: ${tecnologiaSubInterests}
  "]
}

Responda APENAS com um JSON válido contendo os campos extraídos. Se não extraiu nada, retorne {}.

Exemplos:

Usuário: "Meu nome é Maria e tenho 35 anos"
Resposta: {"name": "Maria", "birth_date": "1989-10-26T00:00:00.000Z"}

Usuário: "Moro em São Paulo sim, na zona leste"
Resposta: {"live_in_sao_paulo": true}

Usuário: "Nunca trabalhei ainda, tô procurando o primeiro emprego"
Resposta: {"work_history": "nunca_trabalhei"}

Usuário: "Tenho interesse em gastronomia e tecnologia"
Resposta: {"interests": ["gastronomia", "tecnologia"]}

Usuário: "Gosto de cozinhar, principalmente doces e bolos"
Resposta: {"interests": ["gastronomia"], "sub_interests": ["confeitaria_panificacao"]}

Agora extraia os dados da mensagem do usuário acima:`;
  }

  private parseExtractionResponse(response: string): any {
    try {
      // Remover markdown code blocks se existir
      let cleaned = response.trim();
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/```\n?/g, '');
      }

      const parsed = JSON.parse(cleaned);

      // Validar e limpar dados
      if (parsed.birth_date) {
        parsed.birth_date = new Date(parsed.birth_date);
      }

      return parsed;
    } catch (error) {
      this.logger.warn(`Failed to parse extraction response: ${error.message}`);
      this.logger.debug(`Raw response: ${response}`);
      return {};
    }
  }
}
