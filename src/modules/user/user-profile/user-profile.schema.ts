import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { MongoSchemaDefault } from 'src/shared/mongo/mongo.schema';
import { User } from '../user.schema';

@Schema({
  collection: 'users_profiles',
  versionKey: false,
  ...MongoSchemaDefault,
})
export class UsersProfiles extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  user: Types.ObjectId | User;

  // Dados Pessoais
  @Prop({ type: String })
  name?: string;

  @Prop({ type: String, index: true })
  email?: string;

  @Prop({ type: String, index: true })
  phone?: string;

  @Prop({ type: String })
  phone_secondary?: string;

  @Prop({ type: String, index: true })
  cpf?: string;

  @Prop({ type: String })
  rne?: string;

  @Prop({ type: Date })
  birth_date?: Date;

  @Prop({ type: String, index: true })
  nationality?: string;

  @Prop({ type: Number })
  monthly_income?: number;

  // Localização
  @Prop({ type: Boolean, index: true })
  live_in_sao_paulo?: boolean;

  // Escolaridade
  @Prop({ type: String, index: true })
  education_level?: string;

  // Situação de Moradia
  @Prop({ type: String, index: true })
  housing_status?: string;

  // Histórico de Trabalho
  @Prop({ type: String, index: true })
  work_history?: string;

  // Gênero
  @Prop({ type: String, index: true })
  gender?: string;

  // Orientação Sexual
  @Prop({ type: String })
  sexual_orientation?: string;

  // Raça
  @Prop({ type: String, index: true })
  race?: string;

  // Deficiências
  @Prop({ type: [String], index: true })
  disabilities?: string[];

  // Como conheceu
  @Prop({ type: String })
  how_did_you_know?: string;

  // Programas Sociais
  @Prop({ type: [String], index: true })
  social_programs?: string[];

  // Interesses (áreas de interesse)
  @Prop({ type: [String], index: true })
  interests?: string[];

  // Subinteresses (competências/habilidades específicas)
  @Prop({ type: [String], index: true })
  sub_interests?: string[];
}

export const UsersProfilesSchema = SchemaFactory.createForClass(UsersProfiles);

// Middleware: Remove máscaras de CPF, telefones antes de salvar
UsersProfilesSchema.pre('save', function (next) {
  if (this.cpf) {
    this.cpf = this.cpf.replace(/\D/g, '');
  }
  if (this.phone) {
    this.phone = this.phone.replace(/\D/g, '');
  }
  if (this.phone_secondary) {
    this.phone_secondary = this.phone_secondary.replace(/\D/g, '');
  }
  next();
});

// Middleware: Remove máscaras em findOneAndUpdate
UsersProfilesSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as any;
  if (update.cpf) {
    update.cpf = update.cpf.replace(/\D/g, '');
  }
  if (update.phone) {
    update.phone = update.phone.replace(/\D/g, '');
  }
  if (update.phone_secondary) {
    update.phone_secondary = update.phone_secondary.replace(/\D/g, '');
  }
  next();
});

// Índices compostos para buscas otimizadas
UsersProfilesSchema.index({ user: 1, createdAt: -1 });
UsersProfilesSchema.index({ live_in_sao_paulo: 1, education_level: 1 });
UsersProfilesSchema.index({ work_history: 1, interests: 1 });
UsersProfilesSchema.index({ disabilities: 1, social_programs: 1 });
UsersProfilesSchema.index({ gender: 1, race: 1 });
