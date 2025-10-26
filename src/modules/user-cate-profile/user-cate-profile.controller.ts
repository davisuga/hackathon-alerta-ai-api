import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { UserCateProfileService } from './user-cate-profile.service';
import { UserCateProfile } from './user-cate-profile.schema';

@Controller('user-cate')
export class UserCateProfileController {
  constructor(private readonly userCateService: UserCateProfileService) {}

  @Get()
  async getProfile(
    @Query('userId') userId?: string,
    @Query('documentNumber') documentNumber?: string,
  ) {
    console.log('userId:', userId, 'documentNumber:', documentNumber);
    return this.userCateService.getProfile({ userId, documentNumber: documentNumber });
  }
  @Post()
  async createProfile(@Body() body: UserCateProfile) {
    return this.userCateService.createProfile(body);
  }
}
