import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserCateProfile } from '../user-cate-profile.schema';
import {
  ICreateUserCateProfileDTO,
  IUpdateUserCateProfileDTO,
} from '../user-cate-profile.interface';
import { IMutateUserCateProfile } from './mutate.interface';

@Injectable()
export class MutateUserCateProfileService implements IMutateUserCateProfile {
  constructor(
    @InjectModel(UserCateProfile.name)
    private readonly userCateProfileModel: Model<UserCateProfile>,
  ) {}

  async create(data: ICreateUserCateProfileDTO): Promise<UserCateProfile> {
    const userCateProfile = new this.userCateProfileModel(data);
    return userCateProfile.save();
  }

  async findByUserId(userId: string): Promise<UserCateProfile | null> {
    return this.userCateProfileModel.findOne({ userId }).exec();
  }

  async update(
    userId: string,
    data: IUpdateUserCateProfileDTO,
  ): Promise<UserCateProfile | null> {
    return this.userCateProfileModel
      .findOneAndUpdate({ userId }, data, { new: true })
      .exec();
  }

  async delete(userId: string): Promise<any> {
    return this.userCateProfileModel.findOneAndDelete({ userId }).exec();
  }
}
