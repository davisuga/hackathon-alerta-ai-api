import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersProfiles } from '../user-profile.schema';

@Injectable()
export class MutateUserProfileService {
  private readonly logger = new Logger(MutateUserProfileService.name);

  constructor(
    @InjectModel(UsersProfiles.name)
    private userProfileModel: Model<UsersProfiles>,
  ) {}

  async findOrCreate(userId: Types.ObjectId): Promise<UsersProfiles> {
    try {
      const profile = await this.userProfileModel
        .findOneAndUpdate(
          { user: userId },
          { $setOnInsert: { user: userId } },
          { upsert: true, new: true, lean: false },
        )
        .exec();

      this.logger.log(`Profile found/created for user ${userId}`);
      return profile;
    } catch (error) {
      this.logger.error(`Error finding/creating profile: ${error.message}`);
      throw error;
    }
  }

  async updateProfile(
    userId: Types.ObjectId,
    data: Partial<UsersProfiles>,
  ): Promise<UsersProfiles> {
    try {
      // Remove campos vazios ou undefined
      const cleanData = Object.entries(data).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});

      const profile = await this.userProfileModel
        .findOneAndUpdate(
          { user: userId },
          { $set: cleanData },
          { new: true, upsert: true },
        )
        .exec();

      this.logger.log(
        `Profile updated for user ${userId}: ${Object.keys(cleanData).join(', ')}`,
      );
      return profile;
    } catch (error) {
      this.logger.error(`Error updating profile: ${error.message}`);
      throw error;
    }
  }

  async getProfile(userId: Types.ObjectId): Promise<UsersProfiles | null> {
    try {
      return await this.userProfileModel.findOne({ user: userId }).exec();
    } catch (error) {
      this.logger.error(`Error getting profile: ${error.message}`);
      throw error;
    }
  }
}
