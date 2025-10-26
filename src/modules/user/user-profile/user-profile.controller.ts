import { Controller, Get, Query, NotFoundException } from '@nestjs/common';
import { GetUserProfileService } from './get/get.service';
import { UsersProfiles } from './user-profile.schema';

@Controller('user-profile')
export class UserProfileController {
  constructor(private getUserProfileService: GetUserProfileService) {}

  @Get()
  async getProfile(
    @Query('userId') userId?: string,
    @Query('document') document?: string,
  ) {
    let profile: UsersProfiles | null = null;

    if (userId) {
      profile = await this.getUserProfileService.getByUserId(userId);
    } else if (document) {
      profile = await this.getUserProfileService.getByDocument(document);
    }

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }
}
