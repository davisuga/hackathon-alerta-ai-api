import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { MongoSchemaDefault } from 'src/shared/mongo/mongo.schema';

/** Enums alinhados ao formulário **/
/** SUBSCHEMA: Endereço Residencial **/
@Schema({ _id: false })
export class Address {
  @Prop({ required: true }) cep: string;
  @Prop({ required: true }) street: string;
  @Prop({ required: false }) number?: string;
  @Prop({ required: false }) complement?: string;
  @Prop({ required: true }) city: string;
  @Prop({ required: true }) state: string;
}
const AddressSchema = SchemaFactory.createForClass(Address);

export enum DocumentType {
  CPF = 'CPF',
  RNE = 'RNE',
}

export enum Nationality {
  BR = 'BR',
  OTHER = 'OTHER',
}

export enum EducationLevel {
  FUNDAMENTAL_INCOMPLETE = 'FUNDAMENTAL_INCOMPLETE',
  FUNDAMENTAL_COMPLETE = 'FUNDAMENTAL_COMPLETE',
  HIGH_SCHOOL_INCOMPLETE = 'HIGH_SCHOOL_INCOMPLETE',
  HIGH_SCHOOL_COMPLETE = 'HIGH_SCHOOL_COMPLETE',
  HIGHER_INCOMPLETE = 'HIGHER_INCOMPLETE',
  HIGHER_COMPLETE = 'HIGHER_COMPLETE',
}

export enum HousingStatus {
  HAS_RESIDENCE = 'HAS_RESIDENCE',
  HOMELESS = 'HOMELESS',
}

export enum WorkHistory {
  NEVER = 'NEVER',
  NOT_WORKING = 'NOT_WORKING',
  WORKING = 'WORKING',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum SexualOrientation {
  HETERO = 'HETERO',
  LGBTQIA_PLUS = 'LGBTQIA_PLUS', // “LGBTQIA+” na UI
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

export enum Race {
  WHITE = 'WHITE',
  BLACK = 'BLACK',
  YELLOW = 'YELLOW',
  BROWN = 'BROWN',
  INDIGENOUS = 'INDIGENOUS',
}

export enum Disabilities {
  NONE = 'NONE',
  HEARING = 'HEARING',          // “Auditiva”
  SPEECH = 'SPEECH',            // “Fala”
  PHYSICAL = 'PHYSICAL',        // “Física”
  INTELLECTUAL = 'INTELLECTUAL',
  MULTIPLE = 'MULTIPLE',        // “Múltipla”
  PSYCHOSOCIAL = 'PSYCHOSOCIAL',
  VISUAL = 'VISUAL',
  OTHER = 'OTHER',
}

export enum DiscoveredVia {
  PREFEITURA = 'PREFEITURA',
  CATE_UNIT = 'CATE_UNIT',
  SOCIAL = 'SOCIAL',            // redes sociais
  MEDIA = 'MEDIA',              // TV/Rádio
  GOV_INSTITUTIONS = 'GOV_INSTITUTIONS',
  NGOS = 'NGOS',
  FAMILY = 'FAMILY',
  UNICEF = 'UNICEF',
  MICROSOFT = 'MICROSOFT',
  OTHER = 'OTHER',
}

export enum SocialProgram {
  POT_GAE = 'POT_GAE',
  POT_ABAE = 'POT_ABAE',
  BOLSA_JOVEM = 'BOLSA_JOVEM',
  BOLSA_TECH = 'BOLSA_TECH',
  TEM_SAIDA = 'TEM_SAIDA',
  NONE = 'NONE',
  OTHER = 'OTHER',
}

// (Opcional) usado se precisar do nome da categoria:
export enum InterestCategory {
  CREATIVE_ECONOMY = 'CREATIVE_ECONOMY',
  GASTRONOMY = 'GASTRONOMY',
  MANAGEMENT_WORK = 'MANAGEMENT_WORK',
  ENVIRONMENT = 'ENVIRONMENT',
  HEALTH = 'HEALTH',
  TECHNOLOGY = 'TECHNOLOGY',
}

@Schema({ _id: false })
export class Interests {
  @Prop({ type: [String], default: [] }) creativeEconomy?: string[];
  @Prop({ type: [String], default: [] }) gastronomy?: string[];
  @Prop({ type: [String], default: [] }) managementWork?: string[]; // “Gestão, Empreendedorismo e Trabalho”
  @Prop({ type: [String], default: [] }) environment?: string[];
  @Prop({ type: [String], default: [] }) health?: string[];
  @Prop({ type: [String], default: [] }) technology?: string[];
}
const InterestsSchema = SchemaFactory.createForClass(Interests);

@Schema({
  collection: 'user_cate_profiles',
  versionKey: false,
  ...MongoSchemaDefault,
})
export class UserCateProfile extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: AddressSchema, required: false })
  address?: Address;
  // Identificação básica
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) email: string;
  @Prop() celular?: string;
  @Prop() telefone?: string;

  // Documento (CPF ou RNE)
  @Prop({ enum: DocumentType, required: true })
  documentType: DocumentType;

  @Prop() documentNumber?: string; // cobre CPF ou RNE conforme a escolha

  // Pessoais
  @Prop() birthDate?: Date; // era string
  @Prop({ enum: Nationality, required: true })
  nationality: Nationality;

  @Prop() monthlyIncome?: number;

  // Educação e situação
  @Prop({ enum: EducationLevel, required: true })
  educationLevel: EducationLevel;

  @Prop({ enum: HousingStatus, required: true })
  housingStatus: HousingStatus;

  @Prop({ required: true, default: false })
  residesInSaoPaulo: boolean;

  @Prop({ enum: WorkHistory, required: true })
  workHistory: WorkHistory;

  // Dados demográficos
  @Prop({ enum: Gender }) gender?: Gender;

  @Prop({ enum: SexualOrientation })
  sexualOrientation?: SexualOrientation;

  @Prop({ enum: Race }) race?: Race;

  @Prop({ enum: Disabilities })
  disability?: Disabilities; // a UI tem a opção “Múltipla”, então 1 valor basta

  // Descoberta e programa social
  @Prop({ enum: DiscoveredVia })
  discoveredVia?: DiscoveredVia;

  @Prop({ type: [String], enum: SocialProgram })
  socialPrograms?: SocialProgram[];

  // Interesses
  @Prop({ type: InterestsSchema, default: {} })
  interests?: Interests;

  @Prop() profileCompleteness?: number;
}

export const UserCateProfileSchema =
  SchemaFactory.createForClass(UserCateProfile);

UserCateProfileSchema.index({ userId: 1 }, { unique: true });
UserCateProfileSchema.index({ email: 1 });
UserCateProfileSchema.index({ created_at: -1 });
