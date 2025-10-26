import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { MutateUserService } from './mutate/mutate.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      MongoCollection.user,
      MongoCollection.user_profile,
    ]),
  ],
  controllers: [],
  providers: [MutateUserService],
  exports: [MutateUserService],
})
export class UserModule {}
