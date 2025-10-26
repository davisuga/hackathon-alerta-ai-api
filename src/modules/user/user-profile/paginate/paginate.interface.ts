import { IsOptional, IsString } from 'class-validator';
import { PaginateDto } from 'src/shared/pagination';

export class PaginateUserProfileDto extends PaginateDto {
  @IsOptional()
  @IsString()
  documentNumber?: string;
}

export enum UserProfileAllowedSortFields {
  created_at = 'created_at',
  updated_at = 'updated_at',
  name = 'name',
}
