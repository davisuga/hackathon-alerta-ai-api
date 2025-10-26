import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RecommendedJobsController } from './recommended-jobs.controller';
import { RecommendedJobsService } from './recommended-jobs.service';
import { MongoCollection } from 'src/shared/mongo/mongo.collection';
import { RecommendedJobsCronService } from './recommended-jobs.cron';

@Module({
  imports: [MongooseModule.forFeature([MongoCollection.recommendedJob])],
  controllers: [RecommendedJobsController],
  providers: [RecommendedJobsService, RecommendedJobsCronService],
})
export class RecommendedJobsModule {}
