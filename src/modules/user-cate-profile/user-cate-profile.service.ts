import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { UserCateProfile } from './user-cate-profile.schema';
import { removeUndefinedFields } from 'src/shared/general';

@Injectable()
export class UserCateProfileService {
  constructor(
    @InjectModel(UserCateProfile.name)
    private readonly jobModel: Model<UserCateProfile>,
  ) {}

  async getProfile(filter: {
    userId?: string;
    documentNumber?: string;
  }): Promise<UserCateProfile | null> {
    const filteredFilter = removeUndefinedFields(filter);
    return this.jobModel.findOne(filteredFilter).exec();
  }
  async createProfile(data: UserCateProfile): Promise<UserCateProfile> {
    const profile = new this.jobModel(data);
    return profile.save();
  }

  async upsertProfile(
    data: Partial<UserCateProfile>,
  ): Promise<UserCateProfile> {
    return this.jobModel
      .findOneAndUpdate(
        { userId: data.userId },
        { $set: data },
        { new: true, upsert: true },
      )
      .exec();
  }
}
