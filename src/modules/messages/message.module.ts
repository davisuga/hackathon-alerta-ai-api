import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { MutateMessageService } from './mutate/mutate.service';
import { PaginateMessageService } from './paginate/paginate.service';

@Module({
  imports: [MongooseModule.forFeature([MongoCollection.message])],
  controllers: [],
  providers: [MutateMessageService, PaginateMessageService],
  exports: [MutateMessageService, PaginateMessageService],
})
export class MessageModule {}
