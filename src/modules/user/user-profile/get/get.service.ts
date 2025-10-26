import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersProfiles } from '../user-profile.schema';

@Injectable()
export class GetUserProfileService {
  private readonly logger = new Logger(GetUserProfileService.name);

  constructor(
    @InjectModel(UsersProfiles.name)
    private userProfileModel: Model<UsersProfiles>,
  ) {}

  async getByUserId(userId: string | Types.ObjectId): Promise<UsersProfiles | null> {
    try {
      return await this.userProfileModel
        .findOne({ user: userId })
        .exec();
    } catch (error) {
      this.logger.error(`Error getting profile by userId: ${error.message}`);
      throw error;
    }
  }

  async getByDocument(documentNumber: string): Promise<UsersProfiles | null> {
    try {
      // Remove máscara do documento
      const cleanDocument = documentNumber.replace(/\D/g, '');

      // Busca por CPF ou RNE
      return await this.userProfileModel
        .findOne({
          $or: [
            { cpf: cleanDocument },
            { rne: cleanDocument },
          ],
        })
        .exec();
    } catch (error) {
      this.logger.error(`Error getting profile by document: ${error.message}`);
      throw error;
    }
  }

  async getByEmail(email: string): Promise<UsersProfiles | null> {
    try {
      return await this.userProfileModel
        .findOne({ email: email.toLowerCase() })
        .exec();
    } catch (error) {
      this.logger.error(`Error getting profile by email: ${error.message}`);
      throw error;
    }
  }
}
