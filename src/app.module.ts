import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { UserModule } from './modules/user/user.module';
import { UserCateProfileModule } from './modules/user-cate-profile/user-cate-profile.module';
import { HealthCheckModule } from './modules/health-check/health-check.module';
import { RecommendedJobsModule } from './modules/recommended-jobs/recommended-jobs.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    /*
     * MongoDB
     */
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const uri = await Promise.resolve(
          configService.get<string>('MONGODB_URI'),
        );
        return { uri };
      },
      inject: [ConfigService],
    }),
    // Scheduler
    ScheduleModule.forRoot(),
    HealthCheckModule,
    UserModule,
    UserCateProfileModule,
    WhatsappModule,
    RecommendedJobsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
