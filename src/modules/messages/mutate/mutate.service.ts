import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Message } from '../messages.schema';
import { Model } from 'mongoose';
import { IMutateMessageCreate } from './mutate.interface';
import { MessageStatus } from '../messages.enum';

@Injectable()
export class MutateMessageService {
  constructor(@InjectModel(Message.name) public messageModel: Model<Message>) {}

  async create(body: IMutateMessageCreate) {
    const existingMessage = await this.messageModel.findOne({
      'message.id': body.message.id,
    });

    if (existingMessage) {
      console.log('Message already exists:', body.message.id);
      return existingMessage;
    }

    const newMessage = new this.messageModel(body);

    return await newMessage.save();
  }

  async updateReply(messageId: string, reply: any) {
    const message = await this.messageModel.findOne({
      'message.id': messageId,
    });

    if (!message) {
      console.log('Message not found for reply:', messageId);
      return null;
    }

    message.reply = reply;

    message.status = MessageStatus.ANSWERED;

    const update = await message.save();

    return update;
  }
}
