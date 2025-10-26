import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { MutateUserService } from './mutate/mutate.service';
import { MutateUserProfileService } from './user-profile/mutate/mutate.service';
import { ExtractProfileService } from './user-profile/extract/extract-profile.service';
import { GetUserProfileService } from './user-profile/get/get.service';
import { UserProfileController } from './user-profile/user-profile.controller';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      MongoCollection.user,
      MongoCollection.user_profile,
    ]),
  ],
  controllers: [UserProfileController],
  providers: [
    MutateUserService,
    MutateUserProfileService,
    ExtractProfileService,
    GetUserProfileService,
    GoogleVertexAiService,
  ],
  exports: [MutateUserService, MutateUserProfileService, ExtractProfileService, GetUserProfileService],
})
export class UserModule {}
