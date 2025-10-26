import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'recommended_jobs',
  versionKey: false,
  strict: false, // allow storing the full job object flatly
})
export class RecommendedJob extends Document {
  @Prop({ required: true, unique: true, index: true })
  id: number;
}

export const RecommendedJobSchema =
  SchemaFactory.createForClass(RecommendedJob);

RecommendedJobSchema.index({ id: 1 }, { unique: true });
