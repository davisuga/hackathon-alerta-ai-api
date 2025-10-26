import { Controller, Get, Query, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { GetUserProfileService } from './get/get.service';
import { UsersProfiles } from './user-profile.schema';

@ApiTags('User Profile')
@Controller('user-profile')
export class UserProfileController {
  constructor(private getUserProfileService: GetUserProfileService) {}

  @Get()
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Query user profile by userId, document (CPF/RNE), or email. Returns normalized profile with all fields present (null if not available)'
  })
  @ApiQuery({ name: 'userId', required: false, description: 'MongoDB ObjectId of the user' })
  @ApiQuery({ name: 'document', required: false, description: 'CPF or RNE (accepts with or without mask)' })
  @ApiResponse({ status: 200, description: 'Profile found and returned with all fields normalized' })
  @ApiResponse({ status: 404, description: 'Profile not found' })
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

    // Normaliza o perfil para sempre retornar todos os campos
    return {
      user: profile.user ?? null,
      name: profile.name ?? null,
      email: profile.email ?? null,
      phone: profile.phone ?? null,
      phone_secondary: profile.phone_secondary ?? null,
      cpf: profile.cpf ?? null,
      rne: profile.rne ?? null,
      document_type: profile.document_type ?? null,
      birth_date: profile.birth_date ?? null,
      address: profile.address ? {
        cep: profile.address.cep ?? null,
        street: profile.address.street ?? null,
        number: profile.address.number ?? null,
        complement: profile.address.complement ?? null,
        city: profile.address.city ?? null,
        state: profile.address.state ?? null,
      } : {
        cep: null,
        street: null,
        number: null,
        complement: null,
        city: null,
        state: null,
      },
      nationality: profile.nationality ?? null,
      monthly_income: profile.monthly_income ?? null,
      live_in_sao_paulo: profile.live_in_sao_paulo ?? null,
      education_level: profile.education_level ?? null,
      housing_status: profile.housing_status ?? null,
      work_history: profile.work_history ?? null,
      gender: profile.gender ?? null,
      sexual_orientation: profile.sexual_orientation ?? null,
      race: profile.race ?? null,
      disabilities: profile.disabilities ?? [],
      how_did_you_know: profile.how_did_you_know ?? null,
      social_programs: profile.social_programs ?? [],
      interests: profile.interests ?? [],
      sub_interests: profile.sub_interests ?? [],
      profile_completeness: profile.profile_completeness ?? 0,
    };
  }
}
