import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { MutateMessageService } from './mutate/mutate.service';

@Module({
  imports: [MongooseModule.forFeature([MongoCollection.message])],
  controllers: [],
  providers: [MutateMessageService],
  exports: [MutateMessageService],
})
export class MessageModule {}
