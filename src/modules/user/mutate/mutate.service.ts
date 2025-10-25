import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../user.schema';
import { Model } from 'mongoose';

@Injectable()
export class MutateUserService {
  constructor(@InjectModel(User.name) public userModel: Model<User>) {}

  async findOrCreateByPhone(phone: string, name?: string) {
    const user = await this.userModel
      .findOneAndUpdate(
        { phone },
        { $setOnInsert: { phone, name } },
        { upsert: true, new: true, lean: true },
      )
      .exec();

    return user;
  }
}
