import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaginateDto } from 'src/shared/pagination';
import { MessageStatus } from '../messages.enum';

const TransformToArray = () =>
  Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',');
    return [value];
  });

export class PaginateMessageDto extends PaginateDto {
  @IsOptional()
  @TransformToArray()
  @IsEnum(MessageStatus, { each: true })
  status?: MessageStatus[];

  @IsOptional()
  @TransformToArray()
  @IsArray()
  @IsString({ each: true })
  user?: string[];

  @IsOptional()
  @IsString()
  phone?: string;
}

export enum MessageAllowedSortFields {
  created_at = 'created_at',
  updated_at = 'updated_at',
}
