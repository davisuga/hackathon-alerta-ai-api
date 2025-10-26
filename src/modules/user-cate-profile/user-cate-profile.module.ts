import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  UserCateProfile,
  UserCateProfileSchema,
} from './user-cate-profile.schema';
import { MutateUserCateProfileService } from './mutate/mutate.service';
import { UserCateProfileService } from './user-cate-profile.service';
import { UserModule } from '../user/user.module';
import { UserCateProfileController } from './user-cate-profile.controller';

@Module({
  imports: [
    UserModule,
    MongooseModule.forFeature([
      { name: UserCateProfile.name, schema: UserCateProfileSchema },
    ]),
  ],
  controllers: [UserCateProfileController],
  providers: [UserCateProfileService, MutateUserCateProfileService],
  exports: [UserCateProfileService, MutateUserCateProfileService],
})
export class UserCateProfileModule {}
