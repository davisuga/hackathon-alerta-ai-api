import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CateJobsResponse, Item } from './recommended-jobs.types';
import { RecommendedJob } from './recommended-jobs.schema';

@Injectable()
export class RecommendedJobsService {
  constructor(
    @InjectModel(RecommendedJob.name)
    private readonly jobModel: Model<RecommendedJob>,
  ) {}

  async getRecommendedJobs(page = 1, perPage = 10): Promise<CateJobsResponse> {
    const currentPage = Math.max(1, Number(page) || 1);
    const limit = Math.max(1, Math.min(100, Number(perPage) || 10));
    const skip = (currentPage - 1) * limit;

    const [total, jobs, sumAgg] = await Promise.all([
      this.jobModel.countDocuments({}).exec(),
      this.jobModel.find({}, { _id: 0 }).skip(skip).limit(limit).lean().exec(),
      this.jobModel
        .aggregate([
          { $group: { _id: null, sum: { $sum: '$available_jobs' } } },
        ])
        .exec(),
    ]);

    const lastPage = Math.max(1, Math.ceil(total / limit));
    const path = '/recommended-jobs';
    const makeUrl = (p: number) => `${path}?page=${p}&per_page=${limit}`;

    const links = [
      {
        url: currentPage > 1 ? makeUrl(currentPage - 1) : null,
        label: 'Previous',
        active: false,
      },
      ...Array.from({ length: lastPage }, (_, i) => ({
        url: makeUrl(i + 1),
        label: String(i + 1),
        active: i + 1 === currentPage,
      })),
      {
        url: currentPage < lastPage ? makeUrl(currentPage + 1) : null,
        label: 'Next',
        active: false,
      },
    ];

    const from = total === 0 ? 0 : skip + 1;
    const to = Math.min(skip + jobs.length, total);
    const sumTotalJobs = (sumAgg?.[0]?.sum ?? 0).toString();

    return {
      current_page: currentPage,
      data: (jobs as unknown as Item[]) || [],
      first_page_url: makeUrl(1),
      from,
      last_page: lastPage,
      last_page_url: makeUrl(lastPage),
      links,
      next_page_url: currentPage < lastPage ? makeUrl(currentPage + 1) : '',
      path,
      per_page: limit,
      prev_page_url: currentPage > 1 ? makeUrl(currentPage - 1) : null,
      to,
      total,
      sum_total_jobs: sumTotalJobs,
    } as CateJobsResponse;
  }

  async importRecommendedJobs(payload: CateJobsResponse | Item[]) {
    const jobs: Item[] = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? (payload.data as Item[])
        : [];

    if (!jobs.length) {
      return { matched: 0, modified: 0, upserted: 0, total: 0 };
    }

    const ops = jobs.map((job) => ({
      updateOne: {
        filter: { id: job.id },
        update: { $set: job },
        upsert: true,
      },
    }));

    const res = await this.jobModel.bulkWrite(ops, { ordered: false });

    return {
      matched: res.matchedCount ?? 0,
      modified: res.modifiedCount ?? 0,
      upserted: res.upsertedCount ?? 0,
      total: jobs.length,
    };
  }
}
