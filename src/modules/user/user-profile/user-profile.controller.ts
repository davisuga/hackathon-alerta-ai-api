import { Controller, Get, Query, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PaginateUserProfileService } from './paginate/paginate.service';
import { PaginateUserProfileDto } from './paginate/paginate.interface';

@ApiTags('User Profile')
@Controller('user-profile')
export class UserProfileController {
  constructor(private paginateUserProfileService: PaginateUserProfileService) {}

  @Get()
  @ApiOperation({
    summary: 'Paginate user profiles',
    description:
      'Get paginated list of user profiles. Optionally filter by document (CPF/RNE). Returns most recent profiles first by default.',
  })
  @ApiQuery({
    name: 'documentNumber',
    required: false,
    description: 'CPF or RNE to filter (accepts with or without mask)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (default: 20, max: 100)',
  })
  @ApiQuery({
    name: 'sort_by',
    required: false,
    description:
      'Sort field: created_at, updated_at, name (default: updated_at)',
  })
  @ApiQuery({
    name: 'sort_order',
    required: false,
    description: 'Sort order: asc, desc (default: desc)',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated profiles with normalized fields',
  })
  async paginateProfiles(@Query() query: PaginateUserProfileDto) {
    return await this.paginateUserProfileService.execute(query);
  }
}
