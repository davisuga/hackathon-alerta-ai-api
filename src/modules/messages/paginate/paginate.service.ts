import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { FilterQuery, Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Log, LogAction, LogType } from 'src/shared/log/log.helper';
import { Message } from '../messages.schema';
import {
  MessageAllowedSortFields,
  PaginateMessageDto,
} from './paginate.interface';
import { SortOrder } from 'src/shared/pagination';

@Injectable()
export class PaginateMessageService {
  constructor(@InjectModel(Message.name) public messageModel: Model<Message>) {}

  private buildFilters(parameters: PaginateMessageDto) {
    const query: FilterQuery<Message> = {};

    if (parameters.user) {
      query._id = {
        $in: parameters.user
          .filter((item) => Types.ObjectId.isValid(item))
          .map((item) => new Types.ObjectId(item)),
      };
    }

    if (parameters.status) {
      query.status = { $in: parameters.status.filter(String) };
    }

    if (parameters.phone) {
      query.phone = parameters.phone;
    }

    return { query };
  }

  async execute(parameters: PaginateMessageDto) {
    try {
      const page = Math.max(1, parameters.page || 1);
      const limit = Math.min(100, Math.max(1, parameters.limit || 20));
      const skip = (page - 1) * limit;

      const defaultSortField = MessageAllowedSortFields['updated_at'];

      const sortField: string = Object.values(
        MessageAllowedSortFields,
      ).includes(parameters.sort_by as MessageAllowedSortFields)
        ? parameters.sort_by || defaultSortField
        : defaultSortField;

      const sortOrder = parameters.sort_order === SortOrder.asc ? 1 : -1;

      const filters = this.buildFilters(parameters);

      const sortObject: Record<string, 1 | -1> = {
        [sortField]: sortOrder,
      };

      const [records, total] = await Promise.all([
        this.messageModel
          .find(filters.query, null, { lean: true })
          .sort(sortObject)
          .skip(skip)
          .limit(limit)
          .exec(),
        this.messageModel.countDocuments(filters.query).exec(),
      ]);

      const pages = Math.ceil(total / limit);

      return {
        records,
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
        PaginateMessageService.name,
        this.execute.name,
        LogAction.FAILED,
        {
          parameters,
          error,
        },
      );

      throw new HttpException(
        error?.message || 'MESSAGE_PAGINATE_FAILED',
        error?.status || HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
  }
}
