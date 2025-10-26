import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { FilterQuery, Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Log, LogAction, LogType } from 'src/shared/log/log.helper';
import { UsersProfiles } from '../user-profile.schema';
import {
  UserProfileAllowedSortFields,
  PaginateUserProfileDto,
} from './paginate.interface';
import { SortOrder } from 'src/shared/pagination';
import { normalizeUserProfile } from '../user-profile.helper';

@Injectable()
export class PaginateUserProfileService {
  constructor(
    @InjectModel(UsersProfiles.name)
    public userProfileModel: Model<UsersProfiles>,
  ) {}

  private buildFilters(parameters: PaginateUserProfileDto) {
    const query: FilterQuery<UsersProfiles> = {};

    if (parameters.documentNumber) {
      // Remove máscara do documento
      const cleanDocument = parameters.documentNumber.replace(/\D/g, '');

      // Busca por CPF ou RNE
      query.$or = [{ cpf: cleanDocument }, { rne: cleanDocument }];
    }

    return { query };
  }

  async execute(parameters: PaginateUserProfileDto) {
    try {
      const page = Math.max(1, parameters.page || 1);
      const limit = Math.min(100, Math.max(1, parameters.limit || 20));
      const skip = (page - 1) * limit;

      const defaultSortField = UserProfileAllowedSortFields['updated_at'];

      const sortField: string = Object.values(
        UserProfileAllowedSortFields,
      ).includes(parameters.sort_by as UserProfileAllowedSortFields)
        ? parameters.sort_by || defaultSortField
        : defaultSortField;

      const sortOrder = parameters.sort_order === SortOrder.asc ? 1 : -1;

      const filters = this.buildFilters(parameters);

      const sortObject: Record<string, 1 | -1> = {
        [sortField]: sortOrder,
      };

      const [records, total] = await Promise.all([
        this.userProfileModel
          .find(filters.query, null, { lean: true })
          .populate('user')
          .sort(sortObject)
          .skip(skip)
          .limit(limit)
          .exec(),
        this.userProfileModel.countDocuments(filters.query).exec(),
      ]);

      const pages = Math.ceil(total / limit);

      return {
        records: records.map((profile) => normalizeUserProfile(profile as any)),
        pagination: {
          page,
          pages,
          total,
          per_page: limit,
          has_next_page: page < pages,
          has_prev_page: page > 1,
        },
        sort: {
          field: sortField,
          order: parameters.sort_order || SortOrder.desc,
        },
      };
    } catch (error) {
      Log(
        LogType.ERROR,
        PaginateUserProfileService.name,
        this.execute.name,
        LogAction.FAILED,
        {
          parameters,
          error,
        },
      );

      throw new HttpException(
        error?.message || 'USER_PROFILE_PAGINATE_FAILED',
        error?.status || HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
  }
}
