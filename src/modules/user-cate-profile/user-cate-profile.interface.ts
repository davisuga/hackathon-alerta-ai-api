import {
  DocumentType,
  Nationality,
  EducationLevel,
  HousingStatus,
  WorkHistory,
  Gender,
  SexualOrientation,
  Race,
  Disabilities,
  DiscoveredVia,
  SocialProgram,
} from './user-cate-profile.schema';

export interface IUserInterests {
  creativeEconomy?: string[];
  gastronomy?: string[];
  managementWork?: string[];
  environment?: string[];
  health?: string[];
  technology?: string[];
}

export interface IUserCateProfile {
  _id?: string;
  userId: string;
  name: string;
  email: string;
  celular?: string;
  telefone?: string;
  documentType: DocumentType;
  cpf?: string;
  birthDate?: string;
  nationality: Nationality;
  monthlyIncome?: number;
  educationLevel: EducationLevel;
  housingStatus: HousingStatus;
  residesInSaoPaulo: boolean;
  workHistory: WorkHistory;
  gender?: Gender;
  sexualOrientation?: SexualOrientation;
  race?: Race;
  disability?: Disabilities;
  discoveredVia?: DiscoveredVia;
  socialPrograms?: SocialProgram[];
  interests?: IUserInterests;
  profileCompleteness?: number;
  created_at?: Date;
  updated_at?: Date;
}

export type ICreateUserCateProfileDTO = Omit<
  IUserCateProfile,
  '_id' | 'created_at' | 'updated_at'
>;

export type IUpdateUserCateProfileDTO = Partial<
  Omit<IUserCateProfile, '_id' | 'userId' | 'created_at' | 'updated_at'>
>;
