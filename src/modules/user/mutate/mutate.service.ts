import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from '../user.schema';
import { Model } from 'mongoose';

@Injectable()
export class MutateUserService {
  constructor(@InjectModel(User.name) public userModel: Model<User>) {}
}
