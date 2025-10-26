import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import { MongoSchemaDefault } from 'src/shared/mongo/mongo.schema';
import { MessageProvider, MessageStatus } from './messages.enum';
import { User } from '../user/user.schema';

@Schema({
  collection: 'messages',
  versionKey: false,
  ...MongoSchemaDefault,
})
export class Message extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: false, index: true })
  user: Types.ObjectId | User;

  @Prop({
    required: true,
    enum: MessageStatus,
    default: MessageStatus.PENDING,
    uppercase: true,
  })
  status: MessageStatus;

  @Prop({
    required: true,
    enum: MessageProvider,
    uppercase: true,
  })
  provider: MessageProvider;

  @Prop({ required: true })
  phone: string;

  @Prop({ type: mongoose.Schema.Types.Mixed })
  message: {
    id: string;
    type: string;
    body?: string;
    timestamp: string;
    media?: {
      url: string;
      mimeType: string;
    };
  };

  @Prop({ type: mongoose.Schema.Types.Mixed })
  contact?: {
    name: string;
    wa_id: string;
  };

  @Prop({ type: mongoose.Schema.Types.Mixed })
  metadata?: {
    phone_number_id: string;
    display_phone_number: string;
  };

  @Prop({ type: mongoose.Schema.Types.Mixed })
  reply?: any;

  @Prop({ type: mongoose.Schema.Types.Mixed })
  webhook?: any;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

MessageSchema.index({ 'message.id': 1, provider: 1 }, { unique: true });
MessageSchema.index({ phone: 1, status: 1 });
MessageSchema.index({ provider: 1, status: 1 });
MessageSchema.index({ createdAt: -1 });
