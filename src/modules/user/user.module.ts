import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { MutateUserService } from './mutate/mutate.service';
import { MutateUserProfileService } from './user-profile/mutate/mutate.service';
import { ExtractProfileService } from './user-profile/extract/extract-profile.service';
import { GoogleVertexAiService } from 'src/shared/google/vertex-ai/vertex-ai.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      MongoCollection.user,
      MongoCollection.user_profile,
    ]),
  ],
  controllers: [],
  providers: [
    MutateUserService,
    MutateUserProfileService,
    ExtractProfileService,
    GoogleVertexAiService,
  ],
  exports: [MutateUserService, MutateUserProfileService, ExtractProfileService],
})
export class UserModule {}
